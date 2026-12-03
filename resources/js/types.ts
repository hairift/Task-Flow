export interface AuthUser {
    id: number;
    name: string;
    email: string;
    semester: number;
    studyProgram: string | null;
    targetGpa: number | null;
    initials: string;
    firstName: string;
}

export interface PageProps {
    appName: string;
    auth: { user: AuthUser | null };
    nav: { openTasks: number };
    toast?: string | null;
    errors: Record<string, string>;
    [key: string]: unknown;
}

export interface TaskItem {
    id: number;
    title: string;
    notes: string | null;
    courseId: number | null;
    courseName: string | null;
    dueDate: string | null;
    dueLabel: string | null;
    daysLeft: number | null;
    priority: 'low' | 'normal' | 'high' | 'urgent';
    priorityLabel: string;
    status: 'todo' | 'doing' | 'done';
    statusLabel: string;
    progress: number;
    completedAt: string | null;
    createdAt: string;
}

export interface ComponentItem {
    id: number;
    name: string;
    kind: string;
    kind_label: string;
    weight: number;
    score: number | null;
}

export interface CourseComputation {
    id: number;
    name: string;
    code: string | null;
    credits: number;
    lecturer: string | null;
    room: string | null;
    semester: number;
    components: ComponentItem[];
    total_weight: number;
    graded_weight: number;
    remaining_weight: number;
    score: number | null;
    letter: string | null;
    point: number | null;
    predicate: string | null;
    complete: boolean;
}
