import { geminiModel } from '../config/gemini';
import prisma from '../config/database';
import { BloodGroup, RequestUrgency } from '@prisma/client';
import { DonorMatchResult, EmergencyPriorityScore, ShortagePrediction } from '../types';
import { calculateDistance, getCompatibleDonors, isDonorEligible } from '../utils/helpers';

export class AIService {
  /**
   * AI-powered donor matching system
   * Matches donors to recipients based on multiple factors
   */
  static async matchDonors(
    bloodGroup: BloodGroup,
    latitude: number,
    longitude: number,
    radiusKm: number,
    urgency: RequestUrgency,
    unitsRequired: number
  ): Promise<DonorMatchResult[]> {
    try {
      // Get compatible blood groups
      const compatibleGroups = getCompatibleDonors(bloodGroup);

      // Find potential donors within radius
      const donors = await prisma.donorProfile.findMany({
        where: {
          bloodGroup: {
            in: compatibleGroups,
          },
          isEligible: true,
          notificationEnabled: true,
          latitude: { not: null },
          longitude: { not: null },
        },
        include: {
          user: {
            select: {
              fullName: true,
              phoneNumber: true,
              isActive: true,
            },
          },
        },
      });

      // Filter by distance and calculate scores
      const donorScores: DonorMatchResult[] = [];

      for (const donor of donors) {
        if (!donor.latitude || !donor.longitude || !donor.user.isActive) continue;

        const distance = calculateDistance(
          latitude,
          longitude,
          donor.latitude,
          donor.longitude
        );

        if (distance > radiusKm) continue;

        // Calculate various scores
        const distanceScore = this.calculateDistanceScore(distance, radiusKm);
        const compatibilityScore = this.calculateCompatibilityScore(
          donor.bloodGroup,
          bloodGroup
        );
        const historyScore = this.calculateHistoryScore(
          donor.totalDonations,
          donor.lastDonationDate
        );
        const availabilityScore = isDonorEligible(donor.lastDonationDate) ? 100 : 50;

        // Overall match score
        const matchScore =
          distanceScore * 0.35 +
          compatibilityScore * 0.25 +
          historyScore * 0.2 +
          availabilityScore * 0.2;

        donorScores.push({
          donorId: donor.id,
          matchScore: Math.round(matchScore * 100) / 100,
          distance: Math.round(distance * 100) / 100,
          donorInfo: {
            fullName: donor.user.fullName,
            bloodGroup: donor.bloodGroup,
            totalDonations: donor.totalDonations,
            lastDonationDate: donor.lastDonationDate,
            phoneNumber: donor.user.phoneNumber,
          },
          aiReasoning: this.generateMatchReasoning(
            donor.user.fullName,
            distance,
            donor.totalDonations,
            donor.bloodGroup,
            bloodGroup
          ),
        });
      }

      // Sort by match score
      donorScores.sort((a, b) => b.matchScore - a.matchScore);

      // Use Gemini AI to refine top matches
      if (donorScores.length > 0) {
        await this.refineMatchesWithAI(donorScores.slice(0, 10), urgency, unitsRequired);
      }

      return donorScores;
    } catch (error) {
      console.error('AI Donor Matching Error:', error);
      throw new Error('Failed to match donors');
    }
  }

  /**
   * Calculate distance score (closer is better)
   */
  private static calculateDistanceScore(distance: number, maxRadius: number): number {
    return ((maxRadius - distance) / maxRadius) * 100;
  }

  /**
   * Calculate compatibility score (exact match gets higher score)
   */
  private static calculateCompatibilityScore(
    donorBloodGroup: BloodGroup,
    recipientBloodGroup: BloodGroup
  ): number {
    if (donorBloodGroup === recipientBloodGroup) return 100;
    if (donorBloodGroup === BloodGroup.O_NEGATIVE) return 95; // Universal donor
    return 80;
  }

  /**
   * Calculate history score based on donation count and recency
   */
  private static calculateHistoryScore(
    totalDonations: number,
    lastDonationDate: Date | null
  ): number {
    let score = 0;

    // Donation count score (max 50 points)
    score += Math.min(totalDonations * 5, 50);

    // Recency score (max 50 points)
    if (lastDonationDate) {
      const daysSince = Math.floor(
        (Date.now() - lastDonationDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSince < 90) score += 0; // Too recent
      else if (daysSince < 180) score += 30;
      else if (daysSince < 365) score += 40;
      else score += 50;
    } else {
      score += 25; // Never donated before
    }

    return score;
  }

  /**
   * Generate human-readable reasoning for match
   */
  private static generateMatchReasoning(
    name: string,
    distance: number,
    donations: number,
    donorBlood: BloodGroup,
    recipientBlood: BloodGroup
  ): string {
    const reasons: string[] = [];

    reasons.push(`${name} is ${distance.toFixed(1)}km away`);

    if (donorBlood === recipientBlood) {
      reasons.push('Exact blood group match');
    } else {
      reasons.push('Compatible blood group');
    }

    if (donations > 10) {
      reasons.push(`Experienced donor with ${donations} donations`);
    } else if (donations > 5) {
      reasons.push(`Regular donor with ${donations} donations`);
    } else if (donations > 0) {
      reasons.push(`${donations} previous donation(s)`);
    }

    return reasons.join('. ');
  }

  /**
   * Use Gemini AI to refine and enhance donor matches
   */
  private static async refineMatchesWithAI(
    matches: DonorMatchResult[],
    urgency: RequestUrgency,
    unitsRequired: number
  ): Promise<void> {
    try {
      const prompt = `
You are an AI assistant for a blood donation emergency system. Analyze the following donor matches and provide insights:

Urgency Level: ${urgency}
Units Required: ${unitsRequired}

Top Donors:
${matches.map((m, i) => `${i + 1}. ${m.donorInfo.fullName} - ${m.donorInfo.bloodGroup} - ${m.distance}km away - ${m.donorInfo.totalDonations} donations`).join('\n')}

Provide a brief recommendation (2-3 sentences) on which donors to prioritize and why.
`;

      const result = await geminiModel.generateContent(prompt);
      const response = result.response.text();

      console.log('Gemini AI Recommendation:', response);
    } catch (error) {
      console.error('Gemini AI refinement error:', error);
    }
  }

  /**
   * Predict emergency priority using AI
   */
  static async prioritizeEmergency(
    requestId: string,
    urgency: RequestUrgency,
    patientAge: number,
    diagnosis: string | null,
    unitsRequired: number
  ): Promise<EmergencyPriorityScore> {
    try {
      const prompt = `
You are an AI medical assistant. Analyze this emergency blood request and assign a priority score (0-100):

Urgency: ${urgency}
Patient Age: ${patientAge}
Diagnosis: ${diagnosis || 'Not specified'}
Units Required: ${unitsRequired}

Provide:
1. Priority score (0-100)
2. Brief reasoning
3. Top 3 recommended actions

Format your response as JSON:
{
  "priorityScore": number,
  "reasoning": "string",
  "recommendedActions": ["action1", "action2", "action3"]
}
`;

      const result = await geminiModel.generateContent(prompt);
      const responseText = result.response.text();

      // Extract JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const aiResponse = JSON.parse(jsonMatch[0]);
        return {
          requestId,
          priorityScore: aiResponse.priorityScore,
          reasoning: aiResponse.reasoning,
          recommendedActions: aiResponse.recommendedActions,
        };
      }

      // Fallback
      return {
        requestId,
        priorityScore: urgency === 'CRITICAL' ? 90 : urgency === 'URGENT' ? 70 : 50,
        reasoning: 'AI analysis unavailable, using urgency level',
        recommendedActions: [
          'Contact nearby hospitals',
          'Notify all compatible donors',
          'Prepare emergency transport',
        ],
      };
    } catch (error) {
      console.error('Emergency prioritization error:', error);
      throw new Error('Failed to prioritize emergency');
    }
  }

  /**
   * Predict blood shortage using AI
   */
  static async predictShortage(hospitalId: string): Promise<ShortagePrediction[]> {
    try {
      const inventory = await prisma.bloodInventory.findMany({
        where: { hospitalId },
        include: { hospital: true },
      });

      const predictions: ShortagePrediction[] = [];

      for (const item of inventory) {
        // Simple prediction algorithm (can be enhanced with historical data)
        const averageDailyUsage = 2; // This should come from historical data
        const daysUntilShortage = Math.floor(
          item.unitsAvailable / averageDailyUsage
        );

        if (daysUntilShortage < 7) {
          const shortageDate = new Date();
          shortageDate.setDate(shortageDate.getDate() + daysUntilShortage);

          predictions.push({
            bloodGroup: item.bloodGroup,
            hospitalId,
            predictedShortageDate: shortageDate,
            currentStock: item.unitsAvailable,
            averageDailyUsage,
            confidence: daysUntilShortage < 3 ? 0.9 : 0.7,
          });
        }
      }

      return predictions;
    } catch (error) {
      console.error('Shortage prediction error:', error);
      throw new Error('Failed to predict shortage');
    }
  }

  /**
   * Generate emergency notification message using AI
   */
  static async generateEmergencyMessage(
    bloodGroup: BloodGroup,
    location: string,
    urgency: RequestUrgency,
    hospitalName?: string
  ): Promise<string> {
    try {
      const prompt = `
Generate an urgent but professional SMS notification for blood donors:

Blood Group Needed: ${bloodGroup}
Location: ${location}
Urgency: ${urgency}
${hospitalName ? `Hospital: ${hospitalName}` : ''}

Keep it under 160 characters, clear and actionable.
`;

      const result = await geminiModel.generateContent(prompt);
      return result.response.text().trim();
    } catch (error) {
      console.error('Message generation error:', error);
      return `URGENT: ${bloodGroup} blood needed at ${location}. ${hospitalName ? `Contact ${hospitalName}` : 'Please respond if available.'}`;
    }
  }
}
