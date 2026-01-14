import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Heart, Target, Lightbulb, Globe, Award, Users2 } from "lucide-react";

const About = () => {
  const teamMembers = [
    {
      name: "Zibusiso Mkandla",
      role: "CEO & Co-Founder", 
      bio: "Former Tesla engineer with 10+ years in IoT and NFC technology",
      avatar: "ZM"
    },
    {
      name: "Vespas Manhaka",
      role: "CTO & Co-Founder",
      bio: "Ex-Google developer passionate about seamless user experiences",
      avatar: "VM"
    },
    {
      name: "Mthabisi Ncube",
      role: "Head of Design and Marketing",
      bio: "Award-winning designer focused on human-centered technology",
      avatar: "MN"
    },
    {
      name: " Dumo Ncube",
      role: "VP of Sales",
      bio: "15 years building relationships in the enterprise tech space",
      avatar: "DN"
    }
  ];

  const values = [
    {
      icon: <Lightbulb className="w-6 h-6" />,
      title: "Innovation First",
      description: "We push the boundaries of what's possible with NFC technology, constantly evolving to meet tomorrow's networking needs."
    },
    {
      icon: <Heart className="w-6 h-6" />,
      title: "Human Connection",
      description: "Technology should bring people together, not create barriers. We design for authentic, meaningful professional relationships."
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "Simplicity & Impact",
      description: "The most powerful solutions are often the simplest. We create intuitive experiences that deliver maximum impact."
    },
    {
      icon: <Globe className="w-6 h-6" />,
      title: "Global Accessibility",
      description: "Great networking tools should work everywhere, for everyone. We build with inclusivity and global reach in mind."
    }
  ];

  const milestones = [
    {
      year: "2022",
      title: "Company Founded",
      description: "Started with a vision to revolutionize professional networking"
    },
    {
      year: "2024", 
      title: "First Product Launch",
      description: "Launched our first NFC business cards to overwhelming response"
    },
    {
      year: "2025",
      title: "Series A Funding",
      description: "Raising $1M to accelerate product development and global expansion"
    },
    {
      year: "2023",
      title: "50K+ Users",
      description: "Reached major milestone with users across 40+ countries"
    },
    {
      year: "2024",
      title: "Enterprise Solutions",
      description: "Launched comprehensive B2B platform serving Fortune 500 companies"
    }
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Header */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <Badge variant="secondary" className="mb-4 bg-gradient-hero hover:shadow-glow transition-all duration-300">
            <Users2 className="w-3 h-3 mr-1" />
            About Synq Tech
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Building the Future of{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Professional Networking
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            We believe that in a digital world, human connections matter more than ever. 
            Our mission is to make professional networking effortless, meaningful, and accessible to everyone.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16">
            <Card className="bg-gradient-card border-card-border shadow-card">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-gradient-hero rounded-xl mb-6 flex items-center justify-center shadow-glow">
                  <Target className="w-6 h-6 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
                <p className="text-muted-foreground leading-relaxed">
                  To eliminate the friction in professional networking by creating technology that 
                  enables instant, meaningful connections. We're democratizing access to powerful 
                  networking tools that were once only available to large enterprises.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-card border-card-border shadow-card">
              <CardContent className="p-8">
                <div className="w-12 h-12 bg-gradient-hero rounded-xl mb-6 flex items-center justify-center shadow-glow">
                  <Globe className="w-6 h-6 text-primary-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-4">Our Vision</h2>
                <p className="text-muted-foreground leading-relaxed">
                  A world where every professional interaction creates value. Where networking is 
                  seamless, authentic, and drives real business outcomes. We envision a future where 
                  technology amplifies human connection rather than replacing it.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Core Values</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              The principles that guide everything we do at Synq Tech
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="bg-gradient-card border-card-border shadow-card hover:shadow-float transition-all duration-500 group">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 bg-gradient-hero rounded-xl mx-auto mb-4 flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-300">
                    {value.icon}
                  </div>
                  <h3 className="text-lg font-bold mb-3">{value.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {value.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Meet Our Team</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              The passionate individuals behind Synq Tech's innovation
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <Card key={index} className="bg-gradient-card border-card-border shadow-card hover:shadow-float transition-all duration-500 group">
                <CardContent className="p-6 text-center">
                  <div className="w-20 h-20 bg-gradient-hero rounded-full mx-auto mb-4 flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-300">
                    <span className="text-primary-foreground font-bold text-lg">
                      {member.avatar}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold mb-1">{member.name}</h3>
                  <div className="text-primary font-medium mb-3 text-sm">{member.role}</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {member.bio}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Journey</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Key milestones in our mission to revolutionize professional networking
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-gradient-hero" />
            
            <div className="space-y-12">
              {milestones.map((milestone, index) => (
                <div key={index} className={`flex items-center ${index % 2 === 0 ? '' : 'flex-row-reverse'}`}>
                  <div className={`w-1/2 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                    <Card className="bg-gradient-card border-card-border shadow-card">
                      <CardContent className="p-6">
                        <div className="text-2xl font-bold text-primary mb-2">{milestone.year}</div>
                        <h3 className="text-lg font-bold mb-2">{milestone.title}</h3>
                        <p className="text-sm text-muted-foreground">{milestone.description}</p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div className="w-4 h-4 bg-gradient-hero rounded-full shadow-glow relative z-10" />
                  
                  <div className="w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Awards & Recognition */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Awards & Recognition</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Honored to be recognized by industry leaders
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                award: "Tech Innovation Award 2024",
                organization: "TechCrunch Disrupt",
                description: "Best B2B Networking Solution"
              },
              {
                award: "Startup of the Year",
                organization: "Forbes 30 Under 30",
                description: "Enterprise Technology Category"
              },
              {
                award: "Product Excellence Award",
                organization: "Product Hunt",
                description: "#1 Product of the Day"
              }
            ].map((recognition, index) => (
              <Card key={index} className="bg-gradient-card border-card-border shadow-card text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-gradient-hero rounded-xl mx-auto mb-4 flex items-center justify-center shadow-glow">
                    <Award className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="font-bold mb-2">{recognition.award}</h3>
                  <div className="text-primary font-medium mb-2 text-sm">{recognition.organization}</div>
                  <p className="text-xs text-muted-foreground">{recognition.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-glass" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
            Join Our Mission
          </h2>
          <p className="text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Be part of the networking revolution. Whether you're looking to transform your professional 
            connections or join our growing team, we'd love to hear from you.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="bg-white/20 text-primary-foreground border-white/30 hover:bg-white/30">
              Join Our Team
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button size="lg" variant="secondary" className="bg-white/20 text-primary-foreground border-white/30 hover:bg-white/30" >
              Contact Us
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;