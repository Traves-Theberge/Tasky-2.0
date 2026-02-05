export { };

declare global {
    interface WindowEventMap {
        'tasky:tool': CustomEvent<{
            phase: 'start' | 'done' | 'error';
            name: string;
            args: any;
            output?: any;
            error?: string;
        }>;
        'task:created': CustomEvent<any>;
        'task:completed': CustomEvent<any>;
        'task:updated': CustomEvent<any>;
        'task:deleted': CustomEvent<any>;
        'task:overdue': CustomEvent<any>;
        'voice:listening': Event;
        'voice:processing': Event;
        'voice:speaking': CustomEvent<{ audioLevel?: number }>;
        'voice:idle': Event;
        'app:startup': Event;
    }
}
