require("dotenv").config();
const bcrypt = require("bcryptjs");
const { sequelize, User, College, Course, Placement, Review } = require("./models");

const colleges = [
  {
    name: "Sharda Institute of Technology",
    city: "Greater Noida",
    state: "Uttar Pradesh",
    fees: 180000,
    rating: 4.1,
    overview:
      "A private engineering institute known for its strong industry tie-ups and modern campus infrastructure. Offers a wide range of undergraduate and postgraduate programs across engineering and management.",
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", fees: 180000 },
      { name: "B.Tech Electronics & Communication", duration: "4 years", fees: 165000 },
      { name: "MBA", duration: "2 years", fees: 220000 },
    ],
    placement: {
      avgPackage: 600000,
      highestPackage: 4500000,
      placementRate: 82,
      topRecruiters: "TCS, Infosys, Wipro, Capgemini, Accenture",
    },
  },
  {
    name: "Lucknow National Institute of Engineering",
    city: "Lucknow",
    state: "Uttar Pradesh",
    fees: 145000,
    rating: 3.9,
    overview:
      "An emerging engineering college focused on core branches with growing placement records and active student chapters in robotics and AI research.",
    courses: [
      { name: "B.Tech Mechanical Engineering", duration: "4 years", fees: 145000 },
      { name: "B.Tech Computer Science", duration: "4 years", fees: 160000 },
    ],
    placement: {
      avgPackage: 450000,
      highestPackage: 1800000,
      placementRate: 68,
      topRecruiters: "L&T, Tata Motors, HCL, Tech Mahindra",
    },
  },
  {
    name: "Delhi College of Management Studies",
    city: "New Delhi",
    state: "Delhi",
    fees: 320000,
    rating: 4.4,
    overview:
      "A premier management institute with strong alumni network in finance and consulting. Known for rigorous case-based pedagogy and international exchange programs.",
    courses: [
      { name: "BBA", duration: "3 years", fees: 280000 },
      { name: "MBA", duration: "2 years", fees: 320000 },
    ],
    placement: {
      avgPackage: 950000,
      highestPackage: 3200000,
      placementRate: 91,
      topRecruiters: "Deloitte, EY, KPMG, HDFC Bank, ICICI",
    },
  },
  {
    name: "Bangalore Institute of Information Technology",
    city: "Bangalore",
    state: "Karnataka",
    fees: 250000,
    rating: 4.6,
    overview:
      "A technology-focused institute with deep connections to Bangalore's startup and product engineering ecosystem. Strong emphasis on practical, project-based learning.",
    courses: [
      { name: "B.Tech Computer Science", duration: "4 years", fees: 250000 },
      { name: "B.Tech Artificial Intelligence", duration: "4 years", fees: 270000 },
      { name: "M.Tech Data Science", duration: "2 years", fees: 200000 },
    ],
    placement: {
      avgPackage: 1100000,
      highestPackage: 5800000,
      placementRate: 94,
      topRecruiters: "Google, Flipkart, Swiggy, Microsoft, Amazon",
    },
  },
  {
    name: "Pune Institute of Applied Sciences",
    city: "Pune",
    state: "Maharashtra",
    fees: 195000,
    rating: 4.0,
    overview:
      "A mid-sized institute offering a balanced mix of core and emerging engineering disciplines with a research-oriented faculty base.",
    courses: [
      { name: "B.Tech Civil Engineering", duration: "4 years", fees: 175000 },
      { name: "B.Tech Computer Science", duration: "4 years", fees: 195000 },
    ],
    placement: {
      avgPackage: 580000,
      highestPackage: 2200000,
      placementRate: 75,
      topRecruiters: "Persistent Systems, Cognizant, Bajaj Auto",
    },
  },
  {
    name: "Hyderabad School of Business",
    city: "Hyderabad",
    state: "Telangana",
    fees: 410000,
    rating: 4.5,
    overview:
      "A business school recognized for analytics-driven curriculum and strong recruiter relationships in IT and consulting sectors.",
    courses: [
      { name: "MBA", duration: "2 years", fees: 410000 },
      { name: "PGDM Business Analytics", duration: "1 year", fees: 350000 },
    ],
    placement: {
      avgPackage: 1250000,
      highestPackage: 4100000,
      placementRate: 89,
      topRecruiters: "Amazon, Deloitte, McKinsey, ZS Associates",
    },
  },
  {
    name: "Chennai Institute of Technology",
    city: "Chennai",
    state: "Tamil Nadu",
    fees: 165000,
    rating: 3.8,
    overview:
      "An established engineering college with a long legacy in core engineering disciplines and a growing focus on emerging technologies.",
    courses: [
      { name: "B.Tech Electrical Engineering", duration: "4 years", fees: 160000 },
      { name: "B.Tech Computer Science", duration: "4 years", fees: 170000 },
    ],
    placement: {
      avgPackage: 480000,
      highestPackage: 1600000,
      placementRate: 70,
      topRecruiters: "Ashok Leyland, Ford, Zoho, Freshworks",
    },
  },
  {
    name: "Jaipur Institute of Design & Technology",
    city: "Jaipur",
    state: "Rajasthan",
    fees: 130000,
    rating: 3.7,
    overview:
      "A growing institute combining design thinking with technical education, popular among students looking for interdisciplinary programs.",
    courses: [
      { name: "B.Des Product Design", duration: "4 years", fees: 130000 },
      { name: "B.Tech Computer Science", duration: "4 years", fees: 140000 },
    ],
    placement: {
      avgPackage: 400000,
      highestPackage: 1200000,
      placementRate: 60,
      topRecruiters: "Titan, Local startups, Byju's",
    },
  },
];

const sampleReviews = [
  { rating: 5, comment: "Great faculty support and the placement cell is very proactive. Hostel facilities could be better though." },
  { rating: 4, comment: "Good infrastructure and labs. Internship opportunities are decent if you put in the effort yourself." },
  { rating: 3, comment: "Average experience overall. Some departments are much stronger than others." },
  { rating: 5, comment: "One of the best decisions of my academic life. The alumni network really helps after graduation." },
  { rating: 2, comment: "Placement numbers on the website are a bit inflated compared to what I saw in my batch." },
];

async function seed() {
  console.log("Connecting to database...");
  await sequelize.authenticate();
  await sequelize.sync(); // creates tables if they don't exist

  console.log("Clearing existing data...");
  await Review.destroy({ where: {}, truncate: { cascade: true } });
  await Course.destroy({ where: {}, truncate: { cascade: true } });
  await Placement.destroy({ where: {}, truncate: { cascade: true } });
  await College.destroy({ where: {}, truncate: { cascade: true } });
  await User.destroy({ where: {}, truncate: { cascade: true } });

  console.log("Creating demo user...");
  const demoPasswordHash = await bcrypt.hash("demo1234", 10);
  const demoUser = await User.create({
    name: "Demo User",
    email: "demo@example.com",
    passwordHash: demoPasswordHash,
  });

  console.log("Creating colleges...");
  for (const c of colleges) {
    const college = await College.create({
      name: c.name,
      city: c.city,
      state: c.state,
      fees: c.fees,
      rating: c.rating,
      overview: c.overview,
    });

    for (const course of c.courses) {
      await Course.create({ ...course, collegeId: college.id });
    }

    await Placement.create({ ...c.placement, collegeId: college.id });

    const reviewCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < reviewCount; i++) {
      const r = sampleReviews[Math.floor(Math.random() * sampleReviews.length)];
      await Review.create({
        rating: r.rating,
        comment: r.comment,
        userId: demoUser.id,
        collegeId: college.id,
      });
    }
  }

  console.log(`Seeded ${colleges.length} colleges and demo user (demo@example.com / demo1234)`);
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
