import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Droplet, MapPin, Users, Heart, Bell, Shield } from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Droplet className="w-8 h-8 text-primary-600" />,
      title: 'AI-Powered Matching',
      description: 'Smart donor-recipient matching based on blood type, location, and eligibility',
    },
    {
      icon: <MapPin className="w-8 h-8 text-primary-600" />,
      title: 'Real-Time Location',
      description: 'Find donors and blood banks near you with live location tracking',
    },
    {
      icon: <Bell className="w-8 h-8 text-primary-600" />,
      title: 'Emergency Alerts',
      description: 'Instant notifications to nearby donors during critical emergencies',
    },
    {
      icon: <Users className="w-8 h-8 text-primary-600" />,
      title: 'Community Feed',
      description: 'Share success stories, donation camps, and urgent requests',
    },
    {
      icon: <Heart className="w-8 h-8 text-primary-600" />,
      title: 'Donation History',
      description: 'Track your donations and earn recognition as a life-saver',
    },
    {
      icon: <Shield className="w-8 h-8 text-primary-600" />,
      title: 'Verified & Secure',
      description: 'Hospital verification, QR-based donor cards, and secure data',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-red-50">
      {/* Navigation */}
      <nav className="container-custom py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Droplet className="w-8 h-8 text-primary-600 fill-current" />
            <span className="text-2xl font-bold text-gradient">BloodConnect</span>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => navigate('/login')}>
              Login
            </Button>
            <Button onClick={() => navigate('/register')}>Get Started</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container-custom py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-6xl font-bold mb-6 leading-tight">
            Save Lives with
            <span className="text-gradient block">Smart Blood Donation</span>
          </h1>
          <p className="text-xl text-neutral-600 mb-10 max-w-2xl mx-auto">
            Connect donors with recipients instantly using AI-powered matching, real-time
            location services, and emergency broadcast notifications.
          </p>
          <div className="flex justify-center gap-4">
            <Button size="lg" onClick={() => navigate('/register?role=donor')}>
              <Droplet className="w-5 h-5" />
              Become a Donor
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate('/register?role=recipient')}
            >
              Find Blood
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-8 mt-16 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600">10,000+</div>
              <div className="text-neutral-600 mt-2">Active Donors</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600">5,000+</div>
              <div className="text-neutral-600 mt-2">Lives Saved</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-600">500+</div>
              <div className="text-neutral-600 mt-2">Hospitals</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container-custom py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Why Choose BloodConnect?</h2>
          <p className="text-xl text-neutral-600">
            Modern technology meets life-saving compassion
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} hoverable className="text-center">
              <div className="flex justify-center mb-4">{feature.icon}</div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-neutral-600">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="container-custom py-20">
        <Card variant="elevated" className="text-center bg-gradient-to-r from-primary-600 to-red-600 text-white">
          <h2 className="text-4xl font-bold mb-4">Ready to Make a Difference?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of donors and help save lives in your community
          </p>
          <Button
            size="lg"
            variant="secondary"
            onClick={() => navigate('/register')}
          >
            Sign Up Now
          </Button>
        </Card>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-12 mt-20">
        <div className="container-custom">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Droplet className="w-6 h-6 fill-current" />
                <span className="text-xl font-bold">BloodConnect</span>
              </div>
              <p className="text-neutral-400">
                Connecting donors with recipients to save lives.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-neutral-400">
                <li>About Us</li>
                <li>How It Works</li>
                <li>FAQs</li>
                <li>Contact</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Users</h4>
              <ul className="space-y-2 text-neutral-400">
                <li>Donor Registration</li>
                <li>Find Blood</li>
                <li>Hospital Portal</li>
                <li>Mobile App</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-neutral-400">
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
                <li>Cookie Policy</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-neutral-800 mt-8 pt-8 text-center text-neutral-400">
            <p>&copy; 2024 BloodConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
