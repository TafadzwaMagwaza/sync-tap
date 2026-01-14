import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  ArrowRight, 
  Zap, 
  Shield, 
  Users, 
  Smartphone, 
  Radio, 
  Globe, 
  MousePointer, 
  Share2, 
  TrendingUp, 
  ChevronLeft, 
  ChevronRight,
  CheckCircle2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";

// Assets
import nfcCardVideo from "@/assets/office3.mp4";
import nfcCardVideo1 from "@/assets/office1.mp4";
import nfcCardVideo2 from "@/assets/office.mp4";
import nfcCardHero from "@/assets/nfc-card-hero.webp";
import smartWristbandHero from "@/assets/four_synq.webp";
import synqCardBlack from "@/assets/synq-card-black.webp";

// --- Static Data ---

const STEPS = [
  {
    step: "1",
    title: "Choose Your Device",
    description: "Select from our range of NFC cards or smart wristbands that fit your style",
    icon: Smartphone,
    image: synqCardBlack
  },
  {
    step: "2",
    title: "Customize Your Profile",
    description: "Build your digital profile with contact info, social links, and portfolio",
    icon: MousePointer,
    image: nfcCardHero
  },
  {
    step: "3",
    title: "Share Instantly",
    description: "Tap your device on any smartphone to share your information instantly",
    icon: Share2,
    image: smartWristbandHero
  },
  {
    step: "4",
    title: "Track & Grow",
    description: "Monitor connections, analyze engagement, and grow your network",
    icon: TrendingUp,
    image: nfcCardHero
  }
];

const FEATURES = [
  {
    title: "Digital Business Cards",
    description: "Create stunning digital profiles with your logo, contact info, and social links. Update instantly across all your cards.",
    icon: Smartphone
  },
  {
    title: "Smart Wristbands",
    description: "Wear your networking power. Our sleek wristbands make connecting effortless at events, meetings, and conferences.",
    icon: Users
  },
  {
    title: "Global Compatibility",
    description: "Works with any NFC-enabled device worldwide. No apps needed - just tap and connect instantly.",
    icon: Globe
  }
];

const TESTIMONIALS = [
  {
    name: "Sarah Chen",
    role: "Marketing Director",
    company: "TechCorp",
    quote: "Synq Tech revolutionized our networking events. The instant connection feature saves so much time!"
  },
  {
    name: "Marcus Johnson",
    role: "Sales Executive",
    company: "InnovateCo",
    quote: "I've closed more deals since using Synq Tech cards. The professional impression is unmatched."
  },
  {
    name: "Elena Rodriguez",
    role: "Startup Founder",
    company: "GrowthLab",
    quote: "The analytics insights help me understand my network better. It's like having a CRM in my pocket."
  }
];

const FAQS = [
  {
    question: "How does NFC technology work with smartphones?",
    answer: "NFC (Near Field Communication) is built into most modern smartphones. Simply tap your Synq device on the back of any NFC-enabled phone, and your digital profile opens instantly in their browser. No app downloads required. It works with iPhone (XS and newer) and most Android devices from the past 5 years."
  },
  {
    question: "Can I update my profile information after purchase?",
    answer: "Absolutely! Your profile is fully dynamic and can be updated anytime through our web dashboard. Changes take effect immediately - no need to reprogram your device. Update your contact info, add new social links, change your photo, or switch themes whenever you want."
  },
  {
    question: "What's included with the physical device?",
    answer: "Each device comes pre-programmed and ready to use. You'll receive your NFC card or wristband, a welcome guide, and lifetime access to our platform. The device requires no batteries or charging - it's powered by the phone's NFC field when tapped. All devices include a QR code backup option."
  },
  {
    question: "Can I upgrade from Free to Pro later?",
    answer: "Yes! You can upgrade to Pro anytime from your dashboard. Your existing profile and device will continue working - you'll just unlock additional features like advanced analytics, custom branding, and CRM integrations. We also offer a 7-day free trial of Pro features before you commit."
  },
  {
    question: "Is my data secure and private?",
    answer: "Security is our top priority. All data is encrypted in transit and at rest. You control exactly what information is shared on your profile. We never sell your data to third parties. Your contact analytics are private and only visible to you. We're GDPR compliant and follow industry best practices for data protection."
  },
  {
    question: "Do you offer bulk pricing for teams?",
    answer: "Yes! We offer special enterprise pricing for teams of 10 or more. Enterprise plans include team management tools, centralized billing, admin controls, white-label options, and dedicated support. Contact our sales team for a custom quote tailored to your organization's needs."
  },
  {
    question: "What if my device gets lost or damaged?",
    answer: "If your device is lost, you can instantly deactivate it from your dashboard to protect your information. Replacement devices are available for purchase, and your profile transfers seamlessly. Pro users get one free replacement per year. All devices come with a 1-year manufacturer warranty against defects."
  },
  {
    question: "How long does shipping take?",
    answer: "Standard shipping takes 5-7 business days within the continental US. Expedited shipping (2-3 days) is available at checkout. International shipping is available to most countries and typically takes 10-14 business days. All orders include tracking information sent to your email."
  }
];

// --- Components ---

const VideoSlideshow = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const videos = [nfcCardVideo, nfcCardVideo1, nfcCardVideo2];

  useEffect(() => {
    resetTimeout();
    // Cleanup on unmount
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [currentSlide]);

  const resetTimeout = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => nextSlide(), 5000);
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === videos.length - 1 ? 0 : prev + 1));
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? videos.length - 1 : prev - 1));
  };

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-card p-1 shadow-card h-full group">
      {/* Slideshow container */}
      <div className="relative h-full overflow-hidden rounded-lg bg-black">
        {videos.map((video, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              index === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            <video
              autoPlay={index === currentSlide}
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
            >
              <source src={video} type="video/mp4" />
            </video>
          </div>
        ))}
      </div>

      {/* Navigation Arrows - Visible on hover/mobile */}
      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 bg-background/80 hover:bg-background rounded-full h-8 w-8 shadow-md"
          onClick={prevSlide}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 bg-background/80 hover:bg-background rounded-full h-8 w-8 shadow-md"
          onClick={nextSlide}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex space-x-1.5">
        {videos.map((_, index) => (
          <button
            key={index}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              index === currentSlide ? "bg-white w-4" : "bg-white/40 w-1.5 hover:bg-white/60"
            }`}
            onClick={() => setCurrentSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
      
      <div className="absolute inset-0 pointer-events-none rounded-lg ring-1 ring-inset ring-white/10" />
    </div>
  );
};

const HomePage = () => {
  const navigate = useNavigate();

  const handleCreateProfile = () => navigate("/get-started");
  const handleViewPricing = () => navigate("/products");

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge variant="secondary" className="mb-4 bg-gradient-hero hover:shadow-glow transition-all duration-300">
                  <Zap className="w-3 h-3 mr-1" />
                  Next-Gen Networking
                </Badge>
                <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-tight">
                  Your Digital Identity in{" "}
                  <span className="bg-gradient-hero bg-clip-text text-transparent">
                    One Tap
                  </span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed max-w-xl">
                  Transform how you network with smart NFC business cards and wristbands. 
                  Share your professional profile instantly with a simple tap.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="bg-gradient-hero hover:shadow-glow transition-all duration-300"
                  onClick={handleCreateProfile}
                >
                  Create Your Profile
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                <Button variant="outline" size="lg" 
                  className="hover:bg-accent hover:text-accent-foreground transition-all duration-300"
                  onClick={handleViewPricing}
                >
                  View Pricing
                </Button>
              </div>

              <div className="flex items-center justify-start gap-8 pt-4 border-t border-border/50">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">50K+</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Active Users</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">99.9%</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Uptime</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">24/7</div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Support</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="relative h-48 md:h-56">
                    <VideoSlideshow />
                  </div>
                  <Card className="bg-gradient-card border-card-border shadow-card">
                    <CardContent className="p-6 text-center">
                      <Radio className="w-8 h-8 text-primary mx-auto mb-3" />
                      <h3 className="font-semibold mb-1">Instant Sharing</h3>
                      <p className="text-sm text-muted-foreground">One tap connection</p>
                    </CardContent>
                  </Card>
                </div>
                <div className="space-y-6 pt-12">
                  <Card className="bg-gradient-card border-card-border shadow-card">
                    <CardContent className="p-6 text-center">
                      <Shield className="w-8 h-8 text-secondary mx-auto mb-3" />
                      <h3 className="font-semibold mb-1">Secure</h3>
                      <p className="text-sm text-muted-foreground">End-to-end encryption</p>
                    </CardContent>
                  </Card>
                  <div className="relative overflow-hidden rounded-xl shadow-card bg-gradient-card p-1 h-48 md:h-56">
                    <img 
                      src={smartWristbandHero} 
                      alt="Smart Wristband" 
                      className="w-full h-full object-cover rounded-lg"
                    />
                    <div className="absolute inset-0 bg-gradient-glass rounded-lg pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 bg-gradient-glass backdrop-blur-sm">
              <Zap className="w-3 h-3 mr-1" />
              Simple Process
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Get started in minutes with our simple four-step process
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {STEPS.map((item, index) => (
              <Card key={index} className="bg-gradient-card border-card-border shadow-card hover:shadow-float transition-all duration-500 group h-full">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="relative mb-6 rounded-lg overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4 w-10 h-10 bg-gradient-hero rounded-full flex items-center justify-center text-lg font-bold text-primary-foreground shadow-glow">
                      {item.step}
                    </div>
                  </div>
                  <div className="w-12 h-12 bg-gradient-hero/10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 text-primary">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed flex-grow">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Revolutionary Features for Modern Networking
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Experience the future of professional connections with our advanced NFC technology
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {FEATURES.map((feature, index) => (
              <Card key={index} className="bg-gradient-card border-card-border shadow-card hover:shadow-float transition-all duration-500 group">
                <CardContent className="p-8 text-center h-full flex flex-col items-center">
                  <div className="w-16 h-16 bg-gradient-hero rounded-xl mb-6 flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-300">
                    <feature.icon className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Trusted by Professionals Worldwide
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {TESTIMONIALS.map((testimonial, index) => (
              <Card key={index} className="bg-gradient-card border-card-border shadow-card hover:border-primary/20 transition-colors">
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <p className="text-foreground mb-6 italic leading-relaxed">"{testimonial.quote}"</p>
                  <div className="flex items-center mt-auto">
                    <div className="w-10 h-10 bg-gradient-hero rounded-full flex items-center justify-center mr-3 shadow-inner">
                      <span className="text-primary-foreground font-bold text-sm">
                        {testimonial.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{testimonial.name}</div>
                      <div className="text-muted-foreground text-xs">{testimonial.role} at {testimonial.company}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 bg-gradient-glass backdrop-blur-sm">
              <Zap className="w-3 h-3 mr-1" />
              FAQ
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-muted-foreground">
              Everything you need to know about Synq Tech
            </p>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {FAQS.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="bg-gradient-card border-card-border rounded-lg px-6 shadow-sm">
                <AccordionTrigger className="text-left font-semibold hover:no-underline py-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA Section - Redesigned */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        {/* Background ambient glow to tie into the card */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] -z-10" />
        
        <div className="max-w-5xl mx-auto relative rounded-3xl overflow-hidden shadow-2xl border border-white/10 group">
          {/* Floating Card Backgrounds */}
          <div className="absolute inset-0 bg-gradient-hero" />
          
          {/* Decorative gradient orbs inside the card */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/20 blur-3xl rounded-full" />
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-black/20 blur-3xl rounded-full" />
          
          <div className="relative z-10 px-6 py-16 md:px-16 md:py-20 text-center">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
              Ready to Transform Your Networking?
            </h2>
            <p className="text-lg md:text-xl text-white/90 mb-10 max-w-2xl mx-auto leading-relaxed font-light">
              Join thousands of professionals who've already upgraded their networking game with Synq Tech.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-10">
              <Button 
                size="lg" 
                className="bg-white text-primary hover:bg-white/90 font-semibold h-12 px-8 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 text-base w-full sm:w-auto"
                onClick={handleCreateProfile}
              >
                Start Free Trial
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-transparent text-white border-white/30 hover:bg-white/10 font-semibold h-12 px-8 w-full sm:w-auto"
                onClick={handleViewPricing}
              >
                View Pricing
              </Button>
            </div>

            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-white/80 font-medium">
              <span className="flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-2 text-white" /> 
                No credit card required
              </span>
              <span className="flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-2 text-white" /> 
                Free shipping
              </span>
              <span className="flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-2 text-white" /> 
                Cancel anytime
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;