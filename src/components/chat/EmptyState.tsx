import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, ListTodo, HelpCircle } from 'lucide-react';

interface EmptyStateProps {
    onSuggestionClick: (text: string) => void;
}

const suggestions = [
    { icon: ListTodo, label: 'Create a task', prompt: 'Create a task to ' },
    { icon: MessageSquare, label: 'List my tasks', prompt: 'List my tasks' },
    { icon: HelpCircle, label: 'What can you do?', prompt: 'What can you help me with?' },
];

/**
 * Empty state shown when no messages exist
 */
export const EmptyState: React.FC<EmptyStateProps> = ({ onSuggestionClick }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="flex flex-col items-center justify-center h-full px-6 py-12"
        >
            <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 flex items-center justify-center mb-5"
            >
                <MessageSquare className="w-7 h-7 text-primary/70" />
            </motion.div>

            {/* Welcome Text */}
            <motion.h2
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-xl font-semibold text-foreground mb-2"
            >
                Hey! I'm Tasky
            </motion.h2>
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-sm text-muted-foreground text-center max-w-[280px] mb-8"
            >
                Your personal assistant for managing tasks. Ask me anything or try one of these:
            </motion.p>

            {/* Suggestion Chips */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap gap-2 justify-center max-w-[320px]"
            >
                {suggestions.map((s, i) => (
                    <motion.button
                        key={s.label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => onSuggestionClick(s.prompt)}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card hover:bg-muted/50 border border-border/50 hover:border-border text-sm text-foreground transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                        <s.icon className="w-4 h-4 text-primary/70" />
                        <span>{s.label}</span>
                    </motion.button>
                ))}
            </motion.div>
        </motion.div>
    );
};
