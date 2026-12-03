interface LogoProps {
    className?: string;
    markOnly?: boolean;
}

/** Logo resmi TaskFlow: maskot checklist dan wordmark. */
export default function Logo({ className = 'h-9', markOnly = false }: LogoProps) {
    return (
        <img
            src={markOnly ? '/images/logo-mark.png' : '/images/logo-full.png'}
            alt="TaskFlow"
            className={`${className} w-auto select-none`}
            draggable={false}
        />
    );
}
