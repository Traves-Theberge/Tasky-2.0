import React from 'react';
import { motion } from 'framer-motion';

/**
 * Animated typing indicator (3 bouncing dots)
 */
export const TypingIndicator: React.FC = () => {
    const dotVariants = {
        initial: { y: 0 },
        animate: { y: -6 }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex items-center gap-1.5 px-4 py-3 bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 w-fit ml-3"
        >
            {[0, 1, 2].map((i) => (
                <motion.span
                    key={i}
                    variants={dotVariants}
                    initial="initial"
                    animate="animate"
                    transition={{
                        duration: 0.4,
                        repeat: Infinity,
                        repeatType: "reverse",
                        delay: i * 0.15,
                        ease: "easeInOut"
                    }}
                    className="w-2 h-2 rounded-full bg-primary/70"
                />
            ))}
            <span className="ml-2 text-xs text-muted-foreground">Thinking...</span>
        </motion.div>
    );
};
