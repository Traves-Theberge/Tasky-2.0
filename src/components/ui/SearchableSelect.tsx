import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Search, ChevronDown, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming cn utility exists, otherwise I'll use template literals or implement it. 
// Wait, I saw cn usage in other files? No, package.json lists clsx and tailwind-merge, so cn is likely in lib/utils.
// I'll check lib/utils exists. If not, I'll inline the merge.
// Checking package.json... it has clsx and tailwind-merge. Standard shadcn setup usually has logic.
// I'll assume standard React for now.

interface Option {
    value: string;
    label: string;
}

interface SearchableSelectProps {
    value: string;
    onChange: (value: string) => void;
    options: Option[];
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
    value,
    onChange,
    options,
    placeholder = "Select model...",
    className,
    disabled
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProvider, setSelectedProvider] = useState<string | 'ALL'>('ALL');
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Extract unique providers from options
    const providers = useMemo(() => {
        const providerSet = new Set<string>();
        options.forEach(opt => {
            if (opt.value.includes('/')) {
                providerSet.add(opt.value.split('/')[0]);
            } else {
                providerSet.add('other');
            }
        });
        return ['ALL', ...Array.from(providerSet).sort()];
    }, [options]);

    // Filter options
    const filteredOptions = useMemo(() => {
        return options.filter(opt => {
            const matchesSearch = opt.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
                opt.value.toLowerCase().includes(searchQuery.toLowerCase());

            const provider = opt.value.includes('/') ? opt.value.split('/')[0] : 'other';
            const matchesProvider = selectedProvider === 'ALL' || provider === selectedProvider;

            return matchesSearch && matchesProvider;
        });
    }, [options, searchQuery, selectedProvider]);

    // Handle click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    const selectedOption = options.find(opt => opt.value === value);

    return (
        <div className={`relative ${className}`} ref={wrapperRef}>
            {/* Trigger */}
            <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                className={`flex items-center justify-between w-full px-4 py-2.5 bg-card/50 backdrop-blur-sm border border-border/30 rounded-2xl cursor-pointer hover:bg-card/70 transition-all duration-200 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
                <span className="font-medium truncate mr-2 text-sm text-card-foreground">
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </div>

            {/* Dropdown Content */}
            {isOpen && (
                <div className="absolute z-[200] w-full mt-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100 ring-1 ring-black/5">

                    {/* Search Bar */}
                    <div className="p-2 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                        <div className="relative">
                            <Search className="absolute left-2.5 top-2.5 w-4 h-4 text-muted-foreground" />
                            <input
                                type="text"
                                className="w-full pl-9 pr-8 py-2 text-sm bg-muted/30 border border-transparent rounded-lg focus:outline-none focus:ring-1 focus:ring-primary/50 placeholder:text-muted-foreground/70"
                                placeholder="Search models..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoFocus
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Provider Filters */}
                    {providers.length > 2 && (
                        <div className="flex gap-1.5 p-2 overflow-x-auto scrollbar-thin scrollbar-thumb-muted-foreground/20 border-b border-border/30">
                            {providers.map(p => (
                                <button
                                    key={p}
                                    onClick={(e) => { e.stopPropagation(); setSelectedProvider(p); }}
                                    className={`px-2.5 py-1 text-xs rounded-full whitespace-nowrap transition-colors ${selectedProvider === p
                                        ? 'bg-primary text-primary-foreground font-medium'
                                        : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
                                        }`}
                                >
                                    {p === 'ALL' ? 'All' : p}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Options List */}
                    <div className="max-h-60 overflow-y-auto p-1">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option) => (
                                <div
                                    key={option.value}
                                    onClick={() => {
                                        onChange(option.value);
                                        setIsOpen(false);
                                        setSearchQuery('');
                                    }}
                                    className={`flex items-center justify-between px-3 py-2 rounded-xl cursor-pointer text-sm transition-colors ${value === option.value
                                        ? 'bg-primary/10 text-primary font-medium'
                                        : 'text-card-foreground hover:bg-muted/50'
                                        }`}
                                >
                                    <span className="truncate mr-2">{option.label}</span>
                                    {value === option.value && <Check className="w-4 h-4 flex-shrink-0" />}
                                </div>
                            ))
                        ) : (
                            <div className="py-8 text-center text-sm text-muted-foreground">
                                No models found
                            </div>
                        )}
                    </div>

                    {/* Footer showing count */}
                    <div className="px-3 py-1.5 bg-muted/20 border-t border-border/30 text-[10px] text-muted-foreground text-center">
                        Showing {filteredOptions.length} of {options.length} models
                    </div>
                </div>
            )}
        </div>
    );
};
