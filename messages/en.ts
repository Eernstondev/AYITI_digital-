import type { Messages } from "./fr";

export const en: Messages = {
  demo: {
    banner: "Site in preparation. The courses and prices shown are examples.",
    space: "Demo space: your progress is kept on this device.",
    notSaved: "Demo: this information is not saved.",
  },
  nav: { about: "About", departments: "Departments", courses: "Courses", contact: "Contact", login: "Log in", menu: "Open menu", close: "Close menu", language: "Language" },
  categories: { technologie: "Technology", business: "Business", design: "Design", langues: "Languages", sciences: "Sciences", metiers: "Practical trades", leadership: "Leadership" },
  levels: { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" },
  languages: { fr: "French", ht: "Haitian Creole", en: "English" },
  home: {
    start: "I want to learn", examples: ["Python", "design", "Kreyòl"], text: "Courses in French and Creole that you can follow on your phone, at your own pace.", founder: "Founder",
    morning: "Good morning,", evening: "Hello,",
    letter: [
      "Almost everyone has a phone in their hand. Ayiti Digital grew from that idea: the same phone can teach you a trade, a language or computing, without leaving your town or your job.",
      "We are preparing the courses in French and Creole. You will always see the price before you sign up. And your certificate will carry a number that an employer can check.",
      "We open in 2027. Until then, look at what we are preparing and tell us what is missing.",
    ],
    ps: "P.S. Ayiti Digital is also six departments. Pick a name to find out more.",
    teams: { "academy": "prepares the courses.", "developers": "builds websites and apps.", "ai-lab": "explores artificial intelligence.", "innovation": "tests ideas in the field.", "creative": "draws and tells stories.", "community": "brings everyone together." },
  },
  about: {
    title: "Knowledge has no borders.",
    text: "AYITI DIGITAL is a Haitian organisation for education, technology and innovation, founded by Elien Ernston.",
    rows: [
      { title: "Our ambition", text: "To become a leading institution for digital education, technology and skills in Haiti and the Caribbean." },
      { title: "Many disciplines", text: "We are preparing courses in technology, business, languages, sciences, design and practical trades." },
      { title: "For everyone", text: "Students, professionals, entrepreneurs and complete beginners can learn from a phone." },
      { title: "Clear certificates", text: "Each certificate will state what was assessed and can be checked online. It does not replace a state diploma." },
    ],
  },
  departments: {
    title: "Six departments", text: "Each one carries part of the project. Together they make AYITI DIGITAL more than a school.", courses: "Related courses", next: "Next department",
    items: {
      "academy": {
        short: "Learning and training",
        intro: "AD Academy designs the courses, supports students and issues AYITI DIGITAL certificates.",
        work: [{ title: "A range of courses", text: "Computing, languages, business, sciences and practical trades." }, { title: "Practice", text: "Exercises and quizzes to check what you have understood." }, { title: "Certificates", text: "Issued after an assessment and verifiable online." }],
      },
      "developers": {
        short: "Building software",
        intro: "AD Developers builds websites and apps for schools, companies and organisations in Haiti.",
        work: [{ title: "Websites and apps", text: "Simple, fast tools designed for phones first." }, { title: "Our platform", text: "The team builds and maintains the site where you take your courses." }, { title: "Student projects", text: "Programming students will be able to join real projects." }],
      },
      "ai-lab": {
        short: "Exploring artificial intelligence",
        intro: "AD AI Lab looks at how artificial intelligence can solve practical problems in Haiti.",
        work: [{ title: "Automation", text: "Cutting repetitive work in a school or a company." }, { title: "Creole", text: "Studying tools that can understand and write Haitian Creole." }, { title: "Responsible use", text: "Learning to check an answer and protect your data." }],
      },
      "innovation": {
        short: "Researching and testing",
        intro: "AD Innovation studies needs, tests ideas and helps people move their projects forward.",
        work: [{ title: "Listening first", text: "Understanding a problem with the people who live it." }, { title: "Testing early", text: "Building a simple first version before spending more." }, { title: "Support", text: "Helping an entrepreneur go from an idea to a plan." }],
      },
      "creative": {
        short: "Design and communication",
        intro: "AD Creative handles image, design and communication.",
        work: [{ title: "Visual identity", text: "Logos, posters and materials for organisations." }, { title: "Content", text: "Photos, videos and text for the web and social media." }, { title: "Interfaces", text: "Clear screens that are easy to use the first time." }],
      },
      "community": {
        short: "Meeting and helping each other",
        intro: "AD Community brings students, instructors and partners together.",
        work: [{ title: "Events", text: "Workshops and meetups, online and in Haiti." }, { title: "Study groups", text: "Students on the same course moving forward together." }, { title: "Partnerships", text: "Projects with schools, companies and organisations." }],
      },
    },
  },
  contact: { title: "Contact us.", text: "A question, an idea or a partnership project? Write to us.", name: "My name is", email: "My email is", message: "Here is my message:", submit: "Send message", done: "Demo: your message was not sent. This form will be connected before launch." },
  catalog: { more: "More filters", title: "Courses", search: "Search", category: "Field", level: "Level", language: "Language", price: "Price", sort: "Sort by", any: "All", free: "Free", paid: "Paid", under500: "500 HTG or less", under1000: "1,000 HTG or less", byPopularity: "Popularity", byDate: "Publication date", result: "course", results: "courses", empty: "No course matches these filters.", clear: "Clear filters", pagination: "Pages" },
  course: { free: "Free", objectives: "Objectives", skills: "Skills you gain", programme: "Programme", programmeSoon: "The detailed programme is being prepared.", prerequisites: "Prerequisites", instructor: "Instructor", instructorSoon: "The instructor will be announced before opening.", certification: "Certification", examRule: "Complete the lessons and score at least 70% on the final exam.", progressRule: "Complete all lessons and required activities.", notDiploma: "This certificate is issued by AYITI DIGITAL. It is not a state diploma.", level: "Level", duration: "Duration", language: "Language", certificate: "Certificate", byExam: "After an exam", byProgress: "After validation", lifetime: "One-time purchase, lifetime access under the published terms.", enroll: "Start for free", buy: "Buy this course" },
  checkout: {
    step: "step {n} of {total}",
    pay: "Pay {price}",
    payText: "How would you like to pay?",
    payNumber: "Ayiti Digital’s {provider} number will appear here when we open. Do not send money now.",
    reference: "My transaction number is",
    paid: "I have paid",
    done: "Thank you, {name}.",
    thanks: "Thank you.",
    loginText: "Log in, then you go straight on.",
    doneText: "We are checking your {provider} payment. Once it is approved, the course opens in your space and you get an email.",
    doneFree: "Your course is open. You can start right away.",
    openSpace: "See my space",
    startCourse: "Start",
    demo: "Demo: no email is sent, no account is created and no payment is recorded. Do not enter a real password.",
  },
  auth: { login: "Log in", loginSubmit: "Log in", signup: "Create an account", signupText: "Signing up is free.", signupSubmit: "Create my account", reset: "Forgot password", resetText: "Enter your email to receive a reset link.", resetSubmit: "Send the link", firstName: "First name", lastName: "Last name", email: "Email", phone: "Phone", phoneHint: "At least eight digits, for example 3812 3456.", password: "Password", passwordHint: "8 characters or more.", country: "Country", language: "Preferred language", forgot: "Forgot your password?", noAccount: "No account yet? Sign up", hasAccount: "Already have an account? Log in", demoDone: "Demo: nothing was sent. Accounts open in step 3.", openDemo: "See the demo student space" },
  space: { space: "Student space", language: "Language", hello: "Hello!", welcome: "Pick up where you left off.", home: "Home", courses: "My courses", coursesShort: "Courses", results: "Results", certificates: "Certificates", profile: "Profile", done: "complete", start: "Start", resume: "Resume", review: "Review", browse: "Find another course", passed: "Passed", todo: "To do", noCertificate: "You have no certificate yet. Complete a course to earn one.", save: "Save" },
  player: { lesson: "Lesson", finish: "Mark as complete", completed: "Lesson complete", next: "Next lesson", pdf: "Download the PDF", right: "Correct.", wrong: "Not quite.", retry: "Read the lesson again and retry.", saved: "Your progress is saved automatically." },
  footer: { credit: "Site developed by", launch: "Launch planned for 2027." },
};
