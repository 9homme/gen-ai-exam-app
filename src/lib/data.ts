import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

export interface Question {
    id: string;
    topic: string;
    text: string;
    options: {
        A: string;
        B: string;
        C: string;
        D: string;
    };
    correctAnswer: 'A' | 'B' | 'C' | 'D';
}

interface RawQuestion {
    Sequential_ID: string;
    Topic: string;
    Question_Text: string;
    Option_A: string;
    Option_B: string;
    Option_C: string;
    Option_D: string;
    Correct_Answer: string;
}

// Fisher-Yates shuffle
function shuffle<T>(array: T[]): T[] {
    let currentIndex = array.length, randomIndex;
    const newArray = [...array];

    while (currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [newArray[currentIndex], newArray[randomIndex]] = [newArray[randomIndex], newArray[currentIndex]];
    }

    return newArray;
}

export const getQuestions = async (filename: string = 'data.csv'): Promise<Question[]> => {
    // Prevent directory traversal
    const safeFilename = path.basename(filename);
    const filePath = path.join(process.cwd(), 'public', safeFilename);

    // Fallback to data.csv if file doesn't exist
    if (!fs.existsSync(filePath)) {
        console.warn(`File ${filename} not found, defaulting to data.csv`);
        return getQuestions('data.csv');
    }

    const fileContent = fs.readFileSync(filePath, 'utf8');

    return new Promise((resolve, reject) => {
        Papa.parse<RawQuestion>(fileContent, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                // Check if CSV has expected structure (simple validation)
                if (results.data.length > 0 && !results.data[0].Question_Text) {
                    // Try to map different column names if needed, or just reject
                    // For now assuming same structure
                }

                const questions: Question[] = results.data.map((row) => {
                    return {
                        id: row.Sequential_ID,
                        topic: row.Topic,
                        text: row.Question_Text,
                        options: {
                            A: row.Option_A,
                            B: row.Option_B,
                            C: row.Option_C,
                            D: row.Option_D,
                        },
                        correctAnswer: row.Correct_Answer as 'A' | 'B' | 'C' | 'D',
                    };
                });

                // Return questions in original order
                resolve(questions);
            },
            error: (error: Error) => {
                reject(error);
            },
        });
    });
};

export const getAvailableFiles = async (): Promise<string[]> => {
    const publicDir = path.join(process.cwd(), 'public');
    const files = fs.readdirSync(publicDir);
    return files.filter(file => file.endsWith('.csv'));
};
