'use client';

import { updateUserVerificationStatus } from '@/lib/actions/admin-actions';
import { ShieldCheck, ShieldX } from 'lucide-react';
import { useTransition } from 'react';

interface AdminVerificationFormProps {
    profileId: string;
}

export default function AdminVerificationForm({ profileId }: AdminVerificationFormProps) {
    const [isPending, startTransition] = useTransition();

    const handleVerify = () => {
        startTransition(async () => {
            await updateUserVerificationStatus(profileId, 'verified');
        });
    };

    const handleReject = () => {
        startTransition(async () => {
            await updateUserVerificationStatus(profileId, 'rejected');
        });
    };

    return (
        <div className="flex gap-2">
            <button 
                onClick={handleVerify} 
                disabled={isPending}
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
                <ShieldCheck size={16} />
                {isPending ? '...' : 'Verify'}
            </button>
            <button 
                onClick={handleReject} 
                disabled={isPending}
                className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-bold px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
                <ShieldX size={16} />
                {isPending ? '...' : 'Reject'}
            </button>
        </div>
    );
}