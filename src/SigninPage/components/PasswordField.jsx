import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordField({
    id = 'password',
    label = 'Password',
    value,
    onChange,
    placeholder = '••••••••',
    error,
    autoComplete = 'current-password',
    inputMode,
    autoCorrect = 'off',
    autoCapitalize = 'none',
    spellCheck = false,
}) {
    const [show, setShow] = useState(false);
    const inputRef = useRef(null);
    const isComposingRef = useRef(false);
    const pendingValuesRef = useRef([]);
    const type = show ? 'text' : 'password';

    useEffect(() => {
        const input = inputRef.current;
        if (!input || isComposingRef.current) return;

        const nextValue = value ?? '';
        if (document.activeElement === input) {
            const idx = pendingValuesRef.current.indexOf(nextValue);
            if (idx !== -1) {
                pendingValuesRef.current.splice(0, idx + 1);
                return;
            }
        } else {
            pendingValuesRef.current = [];
        }

        if (input.value !== nextValue) {
            input.value = nextValue;
        }
    }, [value]);

    const notifyChange = (e) => {
        if (!onChange) return;
        pendingValuesRef.current.push(e.currentTarget.value);
        if (pendingValuesRef.current.length > 50) {
            pendingValuesRef.current.shift();
        }
        onChange(e);
    };

    const handleChange = (e) => {
        if (isComposingRef.current) return;
        notifyChange(e);
    };

    const handleCompositionStart = () => {
        isComposingRef.current = true;
    };

    const handleCompositionEnd = (e) => {
        isComposingRef.current = false;
        notifyChange(e);
    };

    const handleBlur = (e) => {
        if (isComposingRef.current) {
            isComposingRef.current = false;
            notifyChange(e);
        }
    };

    const base =
        'block w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400 dark:text-gray-100 dark:placeholder-gray-500 dark:focus:ring-amber-400 dark:focus:border-amber-400 transition-colors pr-10';
    const normal = 'border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800';
    const errored = 'border-red-500 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-800';
    const inputClass = `${base} ${error ? errored : normal}`;

    return (
        <div className="mb-2">
            <label
                htmlFor={id}
                className="mb-1.5 block text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-200"
            >
                {label}
            </label>
            <div className="relative">
                <input
                    ref={inputRef}
                    id={id}
                    name={id}
                    type={type}
                    defaultValue={value ?? ''}
                    onChange={handleChange}
                    onCompositionStart={handleCompositionStart}
                    onCompositionEnd={handleCompositionEnd}
                    onBlur={handleBlur}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    inputMode={inputMode}
                    autoCorrect={autoCorrect}
                    autoCapitalize={autoCapitalize}
                    spellCheck={spellCheck}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${id}-error` : undefined}
                    className={inputClass}
                />
                <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors cursor-pointer"
                    aria-label={show ? 'Hide password' : 'Show password'}
                >
                    {show ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            {error && (
                <p id={`${id}-error`} className="mt-1 text-xs text-red-600 dark:text-red-400 font-medium">
                    {error}
                </p>
            )}
        </div>
    );
}
