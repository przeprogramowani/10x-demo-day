# Interactive Vote Ticker

An interactive vote counting dashboard built with Astro and React. This application visualizes project rankings in real-time as votes are tallied, featuring a smooth "race" animation using Framer Motion.

## 🚀 Features

- **Real-time Visualization**: Watch rankings change dynamically as votes are processed.
- **CSV Parsing**: Upload CSV files with vote data using `papaparse`.
- **Smart Validation**:
  - Ensures unique respondents (filters duplicates by Respondent ID).
  - Validates unique ranks per vote (checks for duplicate projects in top 3).
- **Smooth Animations**: Powered by `framer-motion` for fluid reordering of the leaderboard.
- **Responsive Design**: Clean, modern UI styled with Tailwind CSS.

## 🛠️ Tech Stack

- **Framework**: [Astro](https://astro.build)
- **UI Library**: [React](https://reactjs.org)
- **Styling**: [Tailwind CSS](https://tailwindcss.com)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **CSV Parsing**: [PapaParse](https://www.papaparse.com/)
- **Icons**: [Lucide React](https://lucide.dev)

## 🏃‍♂️ Getting Started

### Prerequisites

- Node.js installed on your machine.

### Installation

1. Clone the repository (if applicable) or navigate to the project directory.
2. Install dependencies:

```bash
npm install
```

### Running the Development Server

Start the local development server:

```bash
npm run dev
```

Visit `http://localhost:4321` in your browser to see the app.

## 📖 Usage

1. **Prepare your CSV**: The application expects a CSV file with vote data.
   - Ensure it contains columns for "Respondent ID" and the top 3 project choices.
   - The application sorts votes by "Submitted at" time if available.
2. **Upload**: Drag and drop your CSV file onto the upload area or click to select.
3. **Count Votes**: Click the "POLICZ GŁOSY" button to start the visualization.
4. **Watch the Race**: Observe the projects climb the leaderboard as points are awarded (+10 for 1st, +5 for 2nd, +2 for 3rd).

## 🏗️ Project Structure

- `src/components/VoteTicker.tsx`: Core component handling CSV parsing, validation, scoring logic, and animations.
- `src/pages/index.astro`: Main entry point integrating the React component.
- `src/PROJECTS.ts`: Configuration file defining the participating projects.
