'use client';

import { useState, useEffect } from 'react';
import { Question } from '@/lib/data';
import styles from '@/app/exam.module.css';
import { CheckCircle, XCircle, HelpCircle, RotateCcw, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

// Fisher-Yates shuffle helper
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

interface ExamState {
    questions: Question[];
    currentIndex: number;
    answers: Record<string, string>;
    isFinished: boolean;
    file: string;
}

interface ExamContainerProps {
    questions: Question[]; // Raw questions from server
    files: string[];
    currentFile: string;
}

export default function ExamContainer({ questions: initialQuestions, files, currentFile }: ExamContainerProps) {
    const [examState, setExamState] = useState<ExamState | null>(null);

    // Initialize or load state
    useEffect(() => {
        const savedState = localStorage.getItem(`examState_${currentFile}`);

        if (savedState) {
            try {
                const parsedState: ExamState = JSON.parse(savedState);
                setExamState(parsedState);
                return;
            } catch (e) {
                console.error("Failed to load state", e);
            }
        }

        initializeExam();
    }, [currentFile]);

    const initializeExam = () => {
        const randomizedQuestions = shuffle(initialQuestions).map(q => {
            const originalOptions = [
                { id: 'A', text: q.options.A },
                { id: 'B', text: q.options.B },
                { id: 'C', text: q.options.C },
                { id: 'D', text: q.options.D },
            ];

            const shuffledOptions = shuffle(originalOptions);

            const newOptionsMap = {
                A: shuffledOptions[0].text,
                B: shuffledOptions[1].text,
                C: shuffledOptions[2].text,
                D: shuffledOptions[3].text,
            };

            const correctOptionIndex = shuffledOptions.findIndex(opt => opt.id === q.correctAnswer);
            const newCorrectKey = ['A', 'B', 'C', 'D'][correctOptionIndex] as 'A' | 'B' | 'C' | 'D';

            return {
                ...q,
                options: newOptionsMap,
                correctAnswer: newCorrectKey
            };
        });

        setExamState({
            questions: randomizedQuestions,
            currentIndex: 0,
            answers: {},
            isFinished: false,
            file: currentFile
        });
    };

    // Persist state
    useEffect(() => {
        if (examState) {
            localStorage.setItem(`examState_${currentFile}`, JSON.stringify(examState));
        }
    }, [examState, currentFile]);

    const handleReset = () => {
        if (confirm('Are you sure you want to reset all progress for this exam?')) {
            localStorage.removeItem(`examState_${currentFile}`);
            initializeExam();
        }
    };

    if (!examState) {
        return <div style={{ padding: '2rem', textAlign: 'center', color: '#fff' }}>Loading Exam...</div>;
    }

    const { questions, currentIndex, answers, isFinished } = examState;
    const currentQuestion = questions[currentIndex];
    const totalQuestions = questions.length;

    // Stats
    const correctCount = Object.keys(answers).filter(id => {
        const q = questions.find(q => q.id === id);
        return q && answers[id] === q.correctAnswer;
    }).length;

    const wrongCount = Object.keys(answers).filter(id => {
        const q = questions.find(q => q.id === id);
        return q && answers[id] !== q.correctAnswer;
    }).length;

    const handleAnswer = (option: string) => {
        if (answers[currentQuestion.id]) return;

        setExamState(prev => prev ? ({
            ...prev,
            answers: { ...prev.answers, [currentQuestion.id]: option }
        }) : null);
    };

    const handleNext = () => {
        setExamState(prev => {
            if (!prev) return null;
            if (prev.currentIndex < prev.questions.length - 1) {
                return { ...prev, currentIndex: prev.currentIndex + 1 };
            } else {
                return { ...prev, isFinished: true };
            }
        });
    };

    const handlePrev = () => {
        setExamState(prev => {
            if (!prev || prev.currentIndex === 0) return prev;
            return { ...prev, currentIndex: prev.currentIndex - 1 };
        });
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newFile = e.target.value;
        window.location.href = `/?file=${newFile}`;
    };

    // Show Summary
    if (isFinished) {
        const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
        return (
            <div className={styles.container}>
                <div className={styles.glassPanel}>
                    <div className={styles.summaryContainer}>
                        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>Exam Completed!</h1>
                        <div className={styles.scoreCircle}>{scorePercentage}%</div>
                        <div className={styles.summaryStats}>
                            <div className={styles.statCard}>
                                <div className={styles.statItem} style={{ justifyContent: 'center', marginBottom: '0.5rem' }}>
                                    <CheckCircle size={24} color="var(--correct)" />
                                </div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{correctCount}</div>
                                <div style={{ opacity: 0.7 }}>Correct</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statItem} style={{ justifyContent: 'center', marginBottom: '0.5rem' }}>
                                    <XCircle size={24} color="var(--wrong)" />
                                </div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{wrongCount}</div>
                                <div style={{ opacity: 0.7 }}>Wrong</div>
                            </div>
                        </div>
                        <p style={{ margin: '2rem 0', lineHeight: '1.6', opacity: 0.9 }}>
                            You answered {correctCount} out of {totalQuestions} questions correctly.
                        </p>
                        <button className={styles.navButton} onClick={handleReset}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <RotateCcw size={18} /> Restart Exam
                            </span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const selectedAnswer = answers[currentQuestion.id];
    const isAnswered = !!selectedAnswer;

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.stats}>
                    <div className={styles.statItem}>
                        <CheckCircle size={18} className={styles.correct} />
                        <span className={styles.correct}>{correctCount}</span>
                    </div>
                    <div className={styles.statItem}>
                        <XCircle size={18} className={styles.wrong} />
                        <span className={styles.wrong}>{wrongCount}</span>
                    </div>
                    <div className={styles.statItem}>
                        <HelpCircle size={18} className={styles.total} />
                        <span className={styles.total}>{currentIndex + 1} / {totalQuestions}</span>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <select
                        value={currentFile}
                        onChange={handleFileChange}
                        style={{
                            background: 'rgba(255, 255, 255, 0.1)',
                            border: '1px solid var(--glass-border)',
                            color: 'var(--foreground)',
                            padding: '0.5rem',
                            borderRadius: '8px',
                            cursor: 'pointer'
                        }}
                    >
                        {files.map(file => (
                            <option key={file} value={file} style={{ color: '#000' }}>{file}</option>
                        ))}
                    </select>

                    <button
                        onClick={handleReset}
                        title="Reset Progress"
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--foreground)',
                            cursor: 'pointer',
                            opacity: 0.7,
                            display: 'flex',
                            alignItems: 'center'
                        }}
                    >
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            {/* Question Card */}
            <div className={styles.glassPanel}>
                <div style={{ marginBottom: '0.5rem', opacity: 0.7, fontSize: '0.9rem', textAlign: 'right' }}>
                    {currentQuestion.topic}
                </div>
                <h2 className={styles.questionText}>{currentQuestion.text}</h2>

                <div className={styles.optionsGrid}>
                    {(['A', 'B', 'C', 'D'] as const).map((optionKey) => {
                        const optionText = currentQuestion.options[optionKey];
                        const isSelected = selectedAnswer === optionKey;
                        const isCorrect = currentQuestion.correctAnswer === optionKey;

                        let buttonClass = styles.optionButton;
                        if (isAnswered) {
                            if (isCorrect) buttonClass += ` ${styles.correct}`;
                            else if (isSelected) buttonClass += ` ${styles.wrong}`;
                        } else if (isSelected) {
                            buttonClass += ` ${styles.selected}`;
                        }

                        return (
                            <button
                                key={optionKey}
                                className={buttonClass}
                                onClick={() => handleAnswer(optionKey)}
                                disabled={isAnswered}
                            >
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <span style={{ fontWeight: 'bold', opacity: 0.7 }}>{optionKey}.</span>
                                    <span>{optionText}</span>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Navigation */}
                <div className={styles.controls}>
                    <button
                        className={`${styles.navButton} ${styles.secondary}`}
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                    >
                        <ChevronLeft size={20} style={{ verticalAlign: 'middle' }} /> Previous
                    </button>

                    {isAnswered && (
                        <button
                            className={styles.navButton}
                            onClick={handleNext}
                        >
                            {currentIndex === totalQuestions - 1 ? 'Finish' : 'Next'} <ChevronRight size={20} style={{ verticalAlign: 'middle' }} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
