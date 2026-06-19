export type Project = {
  id: string;
  name: string;
  category: "Fitness" | "F&B" | "SaaS" | "E-commerce" | "AI Automation" | "Wellness" | "Beauty";
  description: string;
  image: string;
  url: string;
};

export const projects: Project[] = [
  { id: "1", name: "FlexForge Gym", category: "Fitness", description: "Membership-driven gym site with AI trial booking.", image: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800&h=600&fit=crop", url: "#" },
  { id: "2", name: "Iron Habit", category: "Fitness", description: "High-conversion landing for personal training.", image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=600&fit=crop", url: "#" },
  { id: "3", name: "Spice Route", category: "F&B", description: "Restaurant site with menu, reservations, WhatsApp orders.", image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop", url: "#" },
  { id: "4", name: "Brew & Bean", category: "F&B", description: "Cafe storytelling site with location map.", image: "https://images.unsplash.com/photo-1453614512568-c4024d13c247?w=800&h=600&fit=crop", url: "#" },
  { id: "5", name: "Pulse CRM", category: "SaaS", description: "B2B SaaS marketing site with live demo.", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop", url: "#" },
  { id: "6", name: "Stackly", category: "SaaS", description: "Developer tool product page with pricing logic.", image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=600&fit=crop", url: "#" },
  { id: "7", name: "LumeShop", category: "E-commerce", description: "Lighting store with custom catalog & checkout.", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=600&fit=crop", url: "#" },
  { id: "8", name: "Threadline", category: "E-commerce", description: "Fashion brand storefront with AI sizing helper.", image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&h=600&fit=crop", url: "#" },
  { id: "9", name: "Glow Skin Clinic", category: "Beauty", description: "Clinic site with online consult booking.", image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&h=600&fit=crop", url: "#" },
  { id: "10", name: "Lush Locks", category: "Beauty", description: "Hair studio with WhatsApp appointment flow.", image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=600&fit=crop", url: "#" },
  { id: "11", name: "Stillpoint Yoga", category: "Wellness", description: "Class schedule + AI chatbot for new students.", image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=800&h=600&fit=crop", url: "#" },
  { id: "12", name: "Mindframe", category: "Wellness", description: "Therapy practice site with intake automation.", image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=600&fit=crop", url: "#" },
  { id: "13", name: "VoiceDesk AI", category: "AI Automation", description: "24/7 AI receptionist for inbound calls.", image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&h=600&fit=crop", url: "#" },
  { id: "14", name: "LeadLoop", category: "AI Automation", description: "Auto-qualifies leads via WhatsApp & voice.", image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop", url: "#" },
  { id: "15", name: "ConciergeAI", category: "AI Automation", description: "Multilingual AI agent for hospitality.", image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&h=600&fit=crop", url: "#" },
  { id: "16", name: "PrimeFit Studio", category: "Fitness", description: "Boutique studio site with class booking.", image: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&h=600&fit=crop", url: "#" },
];

export const categories = ["All", "Fitness", "F&B", "SaaS", "E-commerce", "AI Automation", "Wellness", "Beauty"] as const;
