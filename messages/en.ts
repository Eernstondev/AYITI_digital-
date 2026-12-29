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
  home: { title: "Your future starts with learning.", text: "Courses in French and Creole that you can follow on your phone, at your own pace.", search: "What do you want to learn?", about: "A Haitian institution for learning, creating and moving forward.", aboutText: "Ayiti Digital brings six departments together around a simple idea: giving everyone the means to gain useful skills without leaving their town or their job.", founder: "Founder", aboutLink: "Read our mission", promises: [{ title: "Clear prices", text: "The price is shown on every course, before you sign up." }, { title: "Verifiable certificates", text: "Each certificate will carry a number that employers can check online." }, { title: "Your language", text: "The site is available in French, Creole and English." }], courses: "Courses", all: "See the full catalogue" },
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
  contact: { title: "Contact us.", text: "A question, an idea or a partnership project? Write to us.", message: "Message", submit: "Send message", done: "Demo: your message was not sent. This form will be connected before launch." },
  catalog: { more: "More filters", title: "Courses", search: "Search", placeholder: "English, Python, pastry", category: "Field", level: "Level", language: "Language", price: "Price", sort: "Sort by", any: "All", free: "Free", paid: "Paid", under500: "500 HTG or less", under1000: "1,000 HTG or less", byPopularity: "Popularity", byDate: "Publication date", result: "course", results: "courses", empty: "No course matches these filters.", clear: "Clear filters", pagination: "Pages" },
  course: { free: "Free", objectives: "Objectives", skills: "Skills you gain", programme: "Programme", programmeSoon: "The detailed programme is being prepared.", prerequisites: "Prerequisites", instructor: "Instructor", instructorSoon: "The instructor will be announced before opening.", certification: "Certification", examRule: "Complete the lessons and score at least 70% on the final exam.", progressRule: "Complete all lessons and required activities.", notDiploma: "This certificate is issued by AYITI DIGITAL. It is not a state diploma.", level: "Level", duration: "Duration", language: "Language", certificate: "Certificate", byExam: "After an exam", byProgress: "After validation", lifetime: "One-time purchase, lifetime access under the published terms.", enroll: "Start for free", buy: "Buy this course" },
  auth: { login: "Log in", loginSubmit: "Log in", signup: "Create an account", signupText: "Signing up is free.", signupSubmit: "Create my account", reset: "Forgot password", resetText: "Enter your email to receive a reset link.", resetSubmit: "Send the link", firstName: "First name", lastName: "Last name", email: "Email", password: "Password", passwordHint: "8 characters or more.", country: "Country", language: "Preferred language", forgot: "Forgot your password?", noAccount: "No account yet? Sign up", hasAccount: "Already have an account? Log in", demoDone: "Demo: nothing was sent. Accounts open in step 3.", openDemo: "See the demo student space" },
  space: { space: "Student space", language: "Language", hello: "Hello!", welcome: "Pick up where you left off.", home: "Home", courses: "My courses", coursesShort: "Courses", results: "Results", certificates: "Certificates", profile: "Profile", done: "complete", start: "Start", resume: "Resume", review: "Review", browse: "Find another course", passed: "Passed", todo: "To do", noCertificate: "You have no certificate yet. Complete a course to earn one.", save: "Save" },
  player: { lesson: "Lesson", finish: "Mark as complete", completed: "Lesson complete", next: "Next lesson", pdf: "Download the PDF", right: "Correct.", wrong: "Not quite.", retry: "Read the lesson again and retry.", saved: "Your progress is saved automatically." },
  footer: { launch: "Launch planned for 2027." },
};
