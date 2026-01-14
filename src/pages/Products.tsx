import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
// ✅ Updated images to WebP
import smartWristbandHero from "@/assets/bands.webp";
import dotHero from "@/assets/four_synq.webp";
import synqCardHero from "@/assets/metal.webp";
import { Label } from "@/components/ui/label";
import { Check, Star, Zap, CreditCard, Users, Building, X } from "lucide-react";
import { useState, useEffect } from "react";

declare global {
  interface Window {
    PaystackPop: {
      setup: (config: any) => { openIframe: () => void }
    }
  }
}

const Products = () => {
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [paymentForm, setPaymentForm] = useState({
    cardNumber: '',
    expiration: '',
    cvc: '',
    fullName: '',
    email: '',
    country: '',
    address: ''
  });
  const [isProcessing, setIsProcessing] = useState(false);

  // Load Paystack script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    document.body.appendChild(script);
    
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const products = [
    {
      name: "Synq Card",
      description: "Our NFC Smart Business Cards are finished in highest quality material and is designed to impress anyone you decide to share your contact with. Our cards are designed to bridge the gap between traditional and modern networking.",
      image: dotHero,
      features: ["Instant profile sharing", "Premium metal construction", "Durable materials", "Analytics tracking"],
      price: "$50.00",
      badge: "New",
    },
    {
      name: "Synq Metal Card", 
      description: "Your Last Business Card. With two ways to share, tap & QR code, standout when networking.Most durable way to Connect.Networking forged in Stainless Steel.",
      image: synqCardHero,
      features: ["Tap to share", "QR code backup", "Multiple colors", "Premium quality"],
      price: "$30.00",
      badge: "Most Popular",
    },
    {
      name: "Synq Band",
      description: "Our stainless steel metal cards are finished in brushed aluminium for a unique and prestigious look. You get to customize your metal card with laser engraving.",
      image: smartWristbandHero,
      features: ["Comfortable wearable", "Waterproof design", "Multiple colors", "Hands-free networking"],
      price: "$30.00",
      badge: "New",
    },
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: "$9",
      priceInCents: 900,
      period: "/month",
      description: "Perfect for individuals getting started",
      features: [
        "1 Digital profile",
        "Basic analytics",
        "Email support",
        "Mobile app access",
        "Custom profile URL",
      ],
      icon: <CreditCard className="w-6 h-6" />,
      popular: false,
    },
    {
      name: "Pro",
      price: "$29",
      priceInCents: 2900,
      period: "/month", 
      description: "Ideal for professionals and entrepreneurs",
      features: [
        "Unlimited profiles",
        "Advanced analytics",
        "Priority support",
        "Custom branding",
        "Lead capture forms",
        "CRM integration",
        "QR code backup",
      ],
      icon: <Users className="w-6 h-6" />,
      popular: true,
    },
    {
      name: "Business",
      price: "$99",
      priceInCents: 9900,
      period: "/month",
      description: "Complete solution for teams and enterprises",
      features: [
        "Everything in Pro",
        "Team management",
        "Bulk card orders",
        "White-label options",
        "API access",
        "Dedicated support",
        "Custom integrations",
        "Enterprise security",
      ],
      icon: <Building className="w-6 h-6" />,
      popular: false,
    },
  ];

  const handlePaystackPayment = () => {
    if (!paymentForm.email || !paymentForm.fullName) {
      alert('Please fill in your email and full name');
      return;
    }

    setIsProcessing(true);

    // Initialize Paystack
    const handler = window.PaystackPop.setup({
      key: 'pk_test_ea1b5a5bcc3a2150a9abb7d7a48e3b139112a0d0',
      email: paymentForm.email,
      amount: selectedPlan.priceInCents * 100,
      currency: 'ZAR',
      ref: 'SYNQ_' + Math.floor((Math.random() * 1000000000) + 1),
      metadata: {
        custom_fields: [
          {
            display_name: "Plan",
            variable_name: "plan",
            value: selectedPlan.name
          },
          {
            display_name: "Full Name",
            variable_name: "full_name",
            value: paymentForm.fullName
          },
          {
            display_name: "Country",
            variable_name: "country",
            value: paymentForm.country
          }
        ]
      },
      onClose: function() {
        setIsProcessing(false);
        alert('Payment window closed');
      },
      callback: function(response: any) {
        // Don't set processing to false here, keep it true while verifying
        console.log('Payment successful, verifying with backend...');
        console.log('Reference:', response.reference);
        
        // Verify payment with your backend (async operation inside regular function)
        fetch('/.netlify/functions/verify-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            reference: response.reference,
            email: paymentForm.email,
            plan: selectedPlan.name
          })
        })
        .then(verifyResponse => {
          console.log('Backend response status:', verifyResponse.status);
          return verifyResponse.json();
        })
        .then(verifyData => {
          console.log('Backend response data:', verifyData);
          
          if (verifyData.success) {
            setIsProcessing(false);
            alert(`Payment successful! Your ${selectedPlan.name} subscription is now active.\n\nReference: ${response.reference}`);
            
            // Close modal and reset form
            setSelectedPlan(null);
            setPaymentForm({
              cardNumber: '',
              expiration: '',
              cvc: '',
              fullName: '',
              email: '',
              country: '',
              address: ''
            });
          } else {
            setIsProcessing(false);
            alert('Payment verification failed. Please contact support with reference: ' + response.reference);
            console.error('Verification failed:', verifyData);
          }
        })
        .catch(error => {
          setIsProcessing(false);
          console.error('Verification error:', error);
          alert('An error occurred verifying your payment. Please contact support with reference: ' + response.reference);
        });
      }
    });

    handler.openIframe();
  };

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Header */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 backdrop-blur-sm">
            <Zap className="w-3 h-3 mr-1" />
            Our Products
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Everything You Need for{" "}
            <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
              Smart Networking
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Discover our complete range of NFC-powered networking solutions designed 
            to elevate your professional connections.
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {products.map((product, index) => (
              <Card key={index} className="bg-card border shadow-lg hover:shadow-xl transition-all duration-500 group relative">
                {product.badge && (
                  <div className="absolute -top-3 -right-3 z-10">
                    <Badge className={`${product.badge === 'Most Popular' ? 'bg-red-800' : 'bg-blue-500'} text-white px-3 py-1`}>
                      {product.badge === 'Most Popular' ? '🏷️ Save 25%' : '💎 New'}
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-4">
                  <div className="h-48 mb-4 flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="max-h-full max-w-full object-contain rounded-lg"
                    />
                  </div>
                  <CardTitle className="text-xl font-bold">{product.name}</CardTitle>
                  <p className="text-muted-foreground">{product.description}</p>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3 mb-6">
                    {product.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center text-sm">
                        <Check className="w-4 h-4 text-primary mr-2 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-2xl font-bold text-primary mb-4">{product.price}</div>
                  <Button className="w-full bg-gradient-hero hover:shadow-glow">
                    Learn More
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Choose Your Perfect Plan
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Flexible pricing options designed to grow with your networking needs
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <Card 
                key={index} 
                className={`bg-card border shadow-lg hover:shadow-xl transition-all duration-500 relative ${
                  plan.popular ? 'ring-2 ring-primary' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-gradient-hero text-primary-foreground px-3 py-1">
                      <Star className="w-3 h-3 mr-1" />
                      Most Popular
                    </Badge>
                  </div>
                )}
                
                <CardHeader className="text-center pb-6">
                  <div className="w-12 h-12 bg-gradient-hero rounded-xl mx-auto mb-4 flex items-center justify-center shadow-glow text-white">
                    {plan.icon}
                  </div>
                  <CardTitle className="text-xl font-bold">{plan.name}</CardTitle>
                  <p className="text-muted-foreground text-sm">{plan.description}</p>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-primary">{plan.price}</span>
                    <span className="text-muted-foreground">{plan.period}</span>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="space-y-3 mb-8">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-center text-sm">
                        <Check className="w-4 h-4 text-primary mr-3 flex-shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  <Button 
                    className={`w-full ${
                      plan.popular 
                        ? 'bg-gradient-hero hover:shadow-glow' 
                        : 'border border-primary/20 hover:bg-primary/10'
                    }`}
                    onClick={() => setSelectedPlan(plan)}
                  >
                    {plan.popular ? 'Get Started' : 'Choose Plan'}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <Badge variant="secondary" className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 backdrop-blur-sm mb-4">
              💎 Enterprise Solutions Available
            </Badge>
            <p className="text-muted-foreground">
              Need custom solutions for your organization?{" "}
              <Button variant="link" className="text-primary p-0 h-auto">
                Contact our enterprise team
              </Button>
            </p>
          </div>
        </div>
      </section>

      {/* Features Comparison */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose Synq Tech?
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: "99.9% Uptime", description: "Reliable service you can trust", icon: "⚡" },
              { title: "Global Support", description: "24/7 customer assistance", icon: "🌍" },
              { title: "Instant Updates", description: "Real-time profile synchronization", icon: "🔄" },
              { title: "Secure & Private", description: "End-to-end encryption", icon: "🔒" },
            ].map((feature, index) => (
              <Card key={index} className="bg-card border shadow-lg text-center">
                <CardContent className="p-6">
                  <div className="text-3xl mb-3">{feature.icon}</div>
                  <h3 className="font-bold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Payment Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="bg-background w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="relative border-b pb-6">
              <button 
                onClick={() => setSelectedPlan(null)}
                className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <CardTitle className="text-2xl font-bold">Add payment method</CardTitle>
              <p className="text-sm text-muted-foreground mt-2">
                Subscribe to {selectedPlan.name} - {selectedPlan.price}{selectedPlan.period}
              </p>
            </CardHeader>
            
            <CardContent className="pt-6 space-y-6">
              {/* Email Field - Required for Paystack */}
              <div>
                <Label htmlFor="email" className="text-sm font-medium text-foreground mb-2 block">
                  Email address <span className="text-red-500">*</span>
                </Label>
                <Input 
                  id="email"
                  type="email"
                  placeholder="your.email@example.com"
                  value={paymentForm.email}
                  onChange={(e) => setPaymentForm({...paymentForm, email: e.target.value})}
                  className="bg-muted/50 border-muted focus:border-cyan-500 focus:ring-cyan-500 h-11"
                  required
                />
              </div>

              <div>
                <Label htmlFor="fullName" className="text-sm font-medium text-foreground mb-2 block">
                  Full name <span className="text-red-500">*</span>
                </Label>
                <Input 
                  id="fullName"
                  value={paymentForm.fullName}
                  onChange={(e) => setPaymentForm({...paymentForm, fullName: e.target.value})}
                  className="bg-muted/50 border-muted focus:border-cyan-500 focus:ring-cyan-500 h-11"
                  required
                />
              </div>

              <div>
                <Label htmlFor="country" className="text-sm font-medium text-foreground mb-2 block">
                  Country or region
                </Label>
                <select 
                  id="country"
                  value={paymentForm.country}
                  onChange={(e) => setPaymentForm({...paymentForm, country: e.target.value})}
                  className="w-full bg-muted/50 border border-muted rounded-md px-3 h-11 text-sm focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none text-foreground"
                >
                  <option value="" className="text-muted-foreground">Select country</option>
                  <option value="South Africa">🇿🇦 South Africa</option>
                  <option value="Zimbabwe">🇿🇼 Zimbabwe</option>
                  <option disabled>─────────────</option>
                  <option value="Botswana">Botswana</option>
                  <option value="Namibia">Namibia</option>
                  <option value="Lesotho">Lesotho</option>
                  <option value="Eswatini">Eswatini</option>
                  <option value="Zambia">Zambia</option>
                  <option value="Mozambique">Mozambique</option>
                  <option value="Malawi">Malawi</option>
                  <option value="Angola">Angola</option>
                  <option disabled>─────────────</option>
                  <option value="United States">United States</option>
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="Canada">Canada</option>
                  <option value="Australia">Australia</option>
                </select>
              </div>

              {/* Option 4: Gradient Background Security Notice */}
              <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border border-blue-200 dark:border-cyan-800 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="text-2xl mt-1 text-blue-600 dark:text-cyan-400">🔒</div>
                  <div>
                    <h4 className="font-semibold text-sm mb-1 text-blue-900 dark:text-cyan-100">
                      Secure Payment with Paystack
                    </h4>
                    <p className="text-xs text-blue-700 dark:text-cyan-300 leading-relaxed">
                      Your payment information is processed securely by Paystack. 
                      Card details are encrypted and never stored on our servers.
                    </p>
                  </div>
                </div>
              </div>

              <div className="text-xs text-muted-foreground leading-relaxed">
                By proceeding, you agree to subscribe to the {selectedPlan.name} plan at {selectedPlan.price}{selectedPlan.period}. 
                You can cancel your subscription at any time.
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <Button 
                  className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 flex-1"
                  onClick={handlePaystackPayment}
                  disabled={isProcessing}
                >
                  {isProcessing ? 'Processing...' : `Pay ${selectedPlan.price}${selectedPlan.period}`}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedPlan(null)}
                  className="border-muted hover:bg-muted/50 px-8"
                  disabled={isProcessing}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default Products;