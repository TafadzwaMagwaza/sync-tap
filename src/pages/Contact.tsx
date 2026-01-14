import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  MessageSquare,
  Headphones,
  Users,
} from "lucide-react";
import { useState } from "react";

const Contact = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    company: "",
    subject: "",
    message: ""
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // UPDATE: Pointing to the Netlify Function endpoint
      const response = await fetch('/.netlify/functions/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      setIsSent(true);
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        company: "",
        subject: "",
        message: ""
      });

      // Reset success message after 5 seconds
      setTimeout(() => setIsSent(false), 5000);
    } catch (error) {
      console.error("Failed to send message:", error);
      alert("Failed to send message. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const contactMethods = [
    {
      icon: <Mail className="w-6 h-6" />,
      title: "Email Us",
      description: "Get in touch via email",
      contact: "hello@synqtech.com",
      cta: "Send Email",
      action: () => {
        window.location.href = "mailto:hello@synqtech.com";
      },
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: "Call Us",
      description: "Speak with our team",
      contact: "+27 68 578 2474",
      cta: "Call Now",
      action: () => {
        window.location.href = "tel:+27685782474";
      },
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Live Chat",
      description: "Chat with support",
      contact: "Available 24/7",
      cta: "Start Chat",
      action: () => {
        alert("Live chat feature coming soon!");
      },
    },
  ];

  const supportOptions = [
    {
      icon: <Headphones className="w-6 h-6" />,
      title: "Technical Support",
      description:
        "Get help with technical issues, setup, and troubleshooting",
      availability: "24/7 Support Available",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Sales Inquiries",
      description:
        "Learn about our products, pricing, and enterprise solutions",
      availability: "Mon-Fri, 9AM-6PM PST",
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Partnership Opportunities",
      description:
        "Explore integration partnerships and collaboration opportunities",
      availability: "Response within 24 hours",
    },
  ];

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Header */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <Badge
            variant="secondary"
            className="mb-4 bg-gradient-hero hover:shadow-glow transition-all duration-300"
          >
            <Mail className="w-3 h-3 mr-1" />
            Get in Touch
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            We'd Love to{" "}
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Hear from You
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Have questions about our products? Need help getting started? Want
            to explore enterprise solutions? Our team is here to help you
            succeed.
          </p>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Contact Form */}
            <Card className="bg-gradient-card border-card-border shadow-card">
              <CardHeader>
                <CardTitle className="text-2xl">Send us a Message</CardTitle>
                <p className="text-muted-foreground">
                  Fill out the form below and we'll get back to you within 24
                  hours.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">First Name</label>
                      <Input
                        name="firstName"
                        placeholder="Enter your first name"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Last Name</label>
                      <Input
                        name="lastName"
                        placeholder="Enter your last name"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      name="email"
                      type="email"
                      placeholder="your.email@company.com"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Company</label>
                    <Input
                      name="company"
                      placeholder="Your company name"
                      value={formData.company}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Subject</label>
                    <Input
                      name="subject"
                      placeholder="What's this about?"
                      value={formData.subject}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Message</label>
                    <Textarea
                      name="message"
                      placeholder="Tell us more about how we can help you..."
                      className="min-h-[120px]"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-gradient-hero hover:shadow-glow"
                    disabled={isLoading}
                  >
                    {isLoading ? "Sending..." : "Send Message"}
                  </Button>

                  {isSent && (
                    <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-md text-center">
                      Message sent successfully! We'll get back to you soon.
                    </div>
                  )}
                </form>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold mb-6">Get in Touch</h2>
                <div className="space-y-6">
                  {contactMethods.map((method, index) => (
                    <Card
                      key={index}
                      className="bg-gradient-card border-card-border shadow-card hover:shadow-float transition-all duration-300"
                    >
                      <CardContent className="p-6 flex items-center">
                        <div className="w-12 h-12 bg-gradient-hero rounded-xl mr-4 flex items-center justify-center shadow-glow">
                          {method.icon}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold">{method.title}</h3>
                          <p className="text-muted-foreground text-sm mb-1">
                            {method.description}
                          </p>
                          <p className="text-primary font-medium">
                            {method.contact}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={method.action}
                        >
                          {method.cta}
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Office Location */}
              <Card className="bg-gradient-card border-card-border shadow-card">
                <CardContent className="p-6">
                  <div className="flex items-start">
                    <div className="w-12 h-12 bg-gradient-hero rounded-xl mr-4 flex items-center justify-center shadow-glow">
                      <MapPin className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-bold mb-2">Visit Our Office</h3>
                      <p className="text-muted-foreground mb-2">
                        Corsair Road
                        <br />
                        Capetown, CA 7441
                        <br />
                        South Africa
                      </p>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="w-4 h-4 mr-2" />
                        Mon-Fri, 8:00 AM - 17:00 PM SAST
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Support Options */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              How We Can Help
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Choose the type of support that best fits your needs
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {supportOptions.map((option, index) => (
              <Card
                key={index}
                className="bg-gradient-card border-card-border shadow-card hover:shadow-float transition-all duration-500 group"
              >
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-gradient-hero rounded-xl mx-auto mb-6 flex items-center justify-center shadow-glow group-hover:scale-110 transition-transform duration-300">
                    {option.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{option.title}</h3>
                  <p className="text-muted-foreground mb-4 leading-relaxed">
                    {option.description}
                  </p>
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary"
                  >
                    {option.availability}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;