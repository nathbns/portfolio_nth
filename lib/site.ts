const email = "nathan.ben-soussan@grenoble-inp.org";

const links = [
  { label: "GitHub", href: "https://github.com/nathbns" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/nathan-ben-soussan-b44167254/" },
  { label: "LeetCode", href: "https://leetcode.com/u/nattendcs/" },
];

const internship = {
  period: "mid-May to mid-September 2027",
  fields: "parallel computing, systems or machine learning",
};

export type Project = { title: string; description: string; href: string; made: string };

const projects: Project[] = [
  {
    title: "Ichor",
    description: "What is left of your AI plans, in the menu bar of your Mac.",
    href: "https://ichor.ben-soussan.com",
    made: "Blood",
  },
  {
    title: "Hemopty",
    description: "A fast terminal for macOS and Linux, driven from the command line.",
    href: "https://hemopty.nathanbensoussan.me",
    made: "Blood",
  },
  {
    title: "Clické",
    description: "Takes screenshots on macOS and makes them look good.",
    href: "https://www.clické.com/",
    made: "Rust, Rune",
  },
  {
    title: "YOCO",
    description: "Reads the position of a real chess game from a photo, from building the dataset to training the network.",
    href: "https://github.com/nathbns/lifprojet_am1_nn",
    made: "PyTorch",
  },
  {
    title: "Tokenizers",
    description: "BPE, WordPiece and Unigram from scratch, with a guide on how they differ.",
    href: "https://github.com/nathbns/tokenizer-implementation_scratch",
    made: "Python",
  },
  {
    title: "Gitact",
    description: "GitHub from the terminal.",
    href: "https://github.com/nathbns/gitact",
    made: "Go",
  },
  {
    title: "equaTrix",
    description: "Solves linear algebra problems and draws them.",
    href: "https://github.com/nathbns/equaTrix",
    made: "C++",
  },
];

const studies = [
  { title: "Master’s in computer science", school: "Grenoble INP – Ensimag, UGA", years: "2026 – 2028" },
  { title: "Bachelor’s in computer science", school: "Claude Bernard University Lyon 1", years: "2023 – 2026" },
  { title: "Bachelor’s in management", school: "IAE, University Lyon 3", years: "2020 – 2023" },
];

export const site = {
  name: "Nathan Ben Soussan",
  url: "https://nathan-bensoussan.vercel.app",
  email,
  description:
    "Computer science engineering student at Grenoble INP – Ensimag, interested in concurrency, parallel computing and machine learning.",
  links,
  internship,
  projects,
  studies,
};
