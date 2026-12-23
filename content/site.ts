// All personal content lives here. Source: PORTFOLIO_CONTEXT.md (confirmed details only).
export const site = {
  name: "Sayan Banerjee",
  brand: "Sayan Banerjee",
  role: "Software Engineer",
  location: "India",
  timezone: "Asia/Kolkata",
  tzLabel: "GMT +5:30",
  email: "sayanbanerjeeee457@gmail.com",
  phone: "9883722425",

  // Your own 3D model. Put a rigged .glb at public/models/ and set the path, e.g. "/models/me.glb".
  // Empty = the built-in procedural stand-in. rotateY turns the model if it doesn't face the camera.
  avatarModel: { url: "/models/sayan-jacket.glb", rotateY: 0 },

  hero: {
    titleLines: ["Turning Ideas Into", "Useful Products."],
    note: ["That's me,", "building something new."],
    intro:
      "I'm Sayan, a computer science undergraduate at KIIT University. I build applications, solve practical problems and lead teams, bringing technology and business together.",
    simple: "Let's Build Something.",
  },

  why: {
    title: ["Engineer. Builder.", "Entrepreneur."],
    note: ["Me, building", "my next app."],
    label: "Where I've been",
    body: "My experience spans fintech, software development, open-source participation and creative work.",
    reviews: [
      { quote: "Fintech internship, working where finance and software meet.", name: "BondScanner", meta: "Fintech intern" },
      { quote: "Internship in full-stack development.", name: "Thiranex", meta: "Full-stack development intern" },
      { quote: "Started and ran a creative and social media agency.", name: "Motion Magic Creations", meta: "Founder" },
      { quote: "Selected for the GeeksforGeeks broadcasting team.", name: "GeeksforGeeks", meta: "Broadcasting team · 2026" },
      { quote: "Contributed to open source as part of GirlScript Summer of Code.", name: "GirlScript Summer of Code", meta: "Open-source contributor · 2026" },
    ],
  },

  craftIntro: {
    lead: "I enjoy building applications, solving practical problems and leading teams. I'm most interested in turning ideas into useful digital products that bring technology and business together.",
    word: ["Software", "Engineer."],
    offers: [
      ["Software engineering", "building useful applications"],
      ["AI engineering", "a field I'm growing into"],
      ["Product development", "from idea to product"],
      ["Entrepreneurship", "founder, Motion Magic Creations"],
    ],
    tags: ["B.Tech CSE · KIIT", "Based in India", "2025 – 2029"],
  },

  work: {
    title: "Selected Work.",
    projects: [
      { name: "Marketroom", tag: "Market simulations", art: "marketroom", url: "https://marketroom.vercel.app/" },
      { name: "Huddle", tag: "Group video calls", art: "meeting", url: "https://huddle-gamma-mauve.vercel.app/" },
      { name: "KampusRath", tag: "Campus mobility", art: "taxi", url: "https://frontend-delta-one-jz8r1mj9u8.vercel.app/" },
      { name: "Afterglow", tag: "Private journal", art: "sunset", url: "https://afterglow-coral.vercel.app/", note: "Sign-in required" },
      { name: "AstroGuard AI", tag: "Astronaut health", art: "orbit", url: "https://v0-astroguard.vercel.app/" },
      { name: "Sahaya", tag: "Scheme discovery", art: "fields", url: "https://entrepreneur-scheme-advisor.vercel.app/" },
    ],
  },

  clients: {
    lead: ["Learning in good company.", "Open it up and see where I've worked and contributed."],
    title: "In Good Company.",
    body: "Teams, programs and communities I've worked and contributed with.",
    logos: ["BondScanner", "GeeksforGeeks", "GirlScript Summer of Code", "Motion Magic Creations", "KIIT University", "Smart India Hackathon", "Thiranex"],
    from: "From Purulia",
    to: "to Bhubaneswar",
    oops: "Oops!",
  },

  services: {
    title: "Things I Build",
    cta: "About me",
    items: [
      ["Applications", "Java, web development, WebRTC"],
      ["AI Projects", "Practical tools with AI"],
      ["Products", "From idea to launch"],
      ["Teams", "Hackathons, open source, founding"],
    ],
    body: "I enjoy building applications, solving practical problems and leading teams. From fintech to open source to creative work, I'm most at home where technology and business meet.",
  },

  craft: {
    a: "Where Code",
    b: "Meets Art.",
    body: "From running a creative agency to writing code, I care about how things look and how they work.",
  },

  footer: {
    kicker: "Still scrolling? Good sign.",
    title: ["Got An Idea", "In Mind?"],
    reply: "I usually reply within a day.",
    pages: [["Home", "#hero"], ["Work", "#work"], ["Experience", "#why"], ["About", "#dev"], ["Skills", "#process"]],
    social: [
      ["GitHub", "https://github.com/sayanbanerjeeee"],
      ["LinkedIn", "https://www.linkedin.com/in/sayan-banerjeeee/"],
      ["LeetCode", "https://leetcode.com/u/sayanbanerjeee/"],
      ["Instagram", "https://www.instagram.com/sayanbanerjeeee/"],
    ] as [string, string][],
    statusLabel: "Currently",
    status: "Studying CSE at KIIT University",
  },
};
