# Gen AI Exam App

A premium, glassmorphism-styled online exam platform built with Next.js. This application loads exam questions from CSV files, randomizes them on each session, and persists user progress.

## Features

- **Dynamic CSV Loading**: Switch between different exam question sets (e.g., `data.csv`, `ai-gen.csv`) directly from the UI.
- **Randomization**: Questions and options are shuffled on every new session using the Fisher-Yates algorithm.
- **State Persistence**: Progress is saved to `localStorage`, allowing users to refresh or close the browser without losing their place.
- **Immediate Feedback**: Instant correct/wrong feedback with score tracking.
- **Glassmorphism UI**: A modern, aesthetically pleasing interface using Vanilla CSS Modules.
- **Responsive Design**: Optimized for various screen sizes.

## Tech Stack

- **Framework**: Next.js 14
- **Language**: TypeScript
- **Styling**: CSS Modules (Vanilla CSS)
- **Icons**: Lucide React
- **Data Parsing**: Papaparse (CSV)

## Getting Started

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/9homme/gen-ai-exam-app.git
    cd gen-ai-exam-app
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Run the development server**:
    ```bash
    npm run dev
    ```

4.  **Open the app**:
    visit [http://localhost:3000](http://localhost:3000).

## Adding New Exams

To add a new exam:
1.  Create a CSV file with the following columns: `Sequential_ID`, `Original_ID`, `Topic`, `Question_Text`, `Option_A`, `Option_B`, `Option_C`, `Option_D`, `Correct_Answer`.
2.  Place the CSV file in the `public/` directory.
3.  The app will automatically detect the new file and add it to the dropdown selector.

## License

MIT
