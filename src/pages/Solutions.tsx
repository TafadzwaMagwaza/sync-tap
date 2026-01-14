import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Building2, Calendar, User, Zap, Users, Handshake, BarChart3 } from "lucide-react";

const Solutions = () => {
  const solutions = [
    {
      title: "For Businesses",
      subtitle: "Elevate your corporate networking",
      icon: <Building2 className="w-8 h-8" />,
      description: "Transform how your team connects with clients, partners, and prospects. Our enterprise solutions provide powerful analytics and team management tools.",
      features: [
        "Team member profiles and management",
        "Corporate branding and customization", 
        "Lead tracking and CRM integration",
        "Bulk card ordering and distribution",
        "Advanced analytics and reporting",
        "White-label options available"
      ],
      benefits: [
        "Increase conversion rates by 40%",
        "Reduce onboarding time by 60%", 
        "Centralized contact management",
        "Professional brand consistency"
      ],
      cta: "Get Enterprise Demo",
      color: "from-blue-500 to-cyan-500"
    },
    {
      title: "For Events",
      subtitle: "Revolutionize event networking",
      icon: <Calendar className="w-8 h-8" />,
      description: "Make every conference, trade show, and networking event more effective. Instant connections, lead capture, and follow-up tools built for event success.",
      features: [
        "Event-specific profile templates",
        "Instant attendee check-in",
        "Real-time lead capture",
        "Custom event branding",
        "Attendee analytics and insights",
        "Post-event follow-up automation"
      ],
      benefits: [
        "3x faster check-in process",
        "85% increase in follow-ups",
        "Zero data entry errors", 
        "Seamless attendee experience"
      ],
      cta: "Plan Your Event",
      color: "from-purple-500 to-pink-500"
    },
    {
      title: "For Individuals",
      subtitle: "Build your personal brand",
      icon: <User className="w-8 h-8" />,
      description: "Stand out from the crowd with a professional digital presence. Perfect for entrepreneurs, freelancers, and professionals looking to expand their network.",
      features: [
        "Personal brand customization",
        "Social media integration",
        "Portfolio and work showcase",
        "Contact analytics and insights",
        "Multiple profile variations",
        "QR code backup options"
      ],
      benefits: [
        "Build lasting impressions",
        "Track networking effectiveness",
        "Never lose a contact again",
        "Professional mobile presence"
      ],
      cta: "Start Personal Profile",
      color: "from-emerald-500 to-teal-500"
    }
  ];

  const useCases = [
    {
      icon: <Handshake className="w-6 h-6" />,
      title: "Sales & Business Development",
      description: "Close more deals with instant contact sharing and lead tracking",
      stats: "45% faster sales cycles"
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Recruitment & HR",
      description: "Streamline candidate interactions and interview processes",
      stats: "60% more qualified leads"
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Marketing & Brand Awareness",
      description: "Amplify brand reach with trackable networking interactions",
      stats: "3x brand engagement"
    }
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Header */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4 bg-gradient-hero hover:shadow-glow transition-all duration-300">
            <Zap className="w-3 h-3 mr-1" />
            Solutions
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Tailored Solutions for{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Every Need
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Whether you're an individual professional, event organizer, or enterprise team, 
            we have the perfect networking solution for your unique requirements.
          </p>
        </div>
      </section>

      {/* Main Solutions */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-16">
          {solutions.map((solution, index) => (
            <div key={index} className={`${index % 2 === 1 ? 'lg:flex-row-reverse' : ''} lg:flex items-center gap-12`}>
              <div className="lg:w-1/2 space-y-8">
                <div className="space-y-4">
                  <div className={`w-16 h-16 bg-gradient-to-r ${solution.color} rounded-xl flex items-center justify-center shadow-glow`}>
                    {solution.icon}
                  </div>
                  <div>
                    <h2 className="text-3xl md:text-4xl font-bold mb-2">{solution.title}</h2>
                    <p className="text-xl text-primary font-medium">{solution.subtitle}</p>
                  </div>
                  <p className="text-lg text-muted-foreground leading-relaxed">
                    {solution.description}
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  {solution.benefits.map((benefit, idx) => (
                    <div key={idx} className="bg-gradient-glass rounded-lg p-4 backdrop-blur-sm">
                      <div className="text-sm font-medium text-primary">✨ {benefit}</div>
                    </div>
                  ))}
                </div>

                <Button size="lg" className="bg-gradient-hero hover:shadow-glow">
                  {solution.cta}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>

              <div className="lg:w-1/2 mt-8 lg:mt-0">
                <Card className="bg-gradient-card border-card-border shadow-card">
                  <CardHeader>
                    <CardTitle className="text-lg">Key Features</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {solution.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start">
                        <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Use Cases */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Proven Results Across Industries
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              See how professionals across different sectors are transforming their networking with Synq Tech
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {useCases.map((useCase, index) => (
              <Card key={index} className="bg-gradient-card border-card-border shadow-card hover:shadow-float transition-all duration-500 group">
                <CardContent className="p-8 text-center">
                  <div className="w-12 h-12 bg-gradient-hero rounded-xl mx-auto mb-6 flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-300">
                    {useCase.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{useCase.title}</h3>
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    {useCase.description}
                  </p>
                  <div className="text-2xl font-bold text-primary">{useCase.stats}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Integration Partners */}
      {/* <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Seamless Integrations
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Connect with your favorite tools and platforms for a unified workflow
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
            {[
              "Salesforce", "HubSpot", "Mailchimp", "Slack", "Microsoft Teams", "Zoom",
              "LinkedIn", "Google Workspace", "Zapier", "Outlook", "Calendly", "Notion"
            ].map((integration, index) => (
              <Card key={index} className="bg-gradient-card border-card-border shadow-card hover:shadow-float transition-all duration-300 group">
                <CardContent className="p-4 text-center">
                  <div className="w-8 h-8 bg-gradient-hero rounded-lg mx-auto mb-2 group-hover:scale-110 transition-transform duration-300" />
                  <div className="text-xs font-medium">{integration}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section> */}

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-glass" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
            Ready to Transform Your Networking Strategy?
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Join industry leaders who've already revolutionized their professional connections with Synq Tech.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="bg-white/20 text-primary-foreground border-white/30 hover:bg-white/30">
              Schedule Consultation
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button size="lg"  variant="secondary" className="bg-white/20 text-primary-foreground border-white/30 hover:bg-white/30">
              View Case Studies
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Solutions;