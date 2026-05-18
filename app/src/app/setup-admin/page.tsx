'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Shield, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function SetupAdminPage() {
    const { user, appUser, loading } = useAuth();
    const [secretKey, setSecretKey] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handlePromote = async () => {
        if (!user) return;

        setStatus('loading');
        setMessage('');

        try {
            const token = await user.getIdToken();
            const response = await fetch('/api/setup-admin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    userId: user.uid,
                    secretKey: secretKey || undefined,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                setStatus('success');
                setMessage('¡Promoción exitosa! Recarga la página para ver los cambios.');
            } else {
                setStatus('error');
                setMessage(data.error || 'Error al promover usuario');
            }
        } catch (error) {
            setStatus('error');
            setMessage('Error de conexión');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background text-[#00f3ff] font-mono">
                <div className="animate-pulse text-xl">{">"} SYSTEM_INIT...</div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4 font-mono">
                <Card className="w-full max-w-md border-[#ff0033]/30 bg-black/50 backdrop-blur">
                    <CardHeader className="text-center">
                        <XCircle className="mx-auto h-12 w-12 text-[#ff0033] mb-4" />
                        <CardTitle className="text-[#ff0033]">ACCESO DENEGADO</CardTitle>
                        <CardDescription>Debes iniciar sesión primero</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link href="/">
                            <Button className="w-full" variant="outline">
                                Ir a Login
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Already a COMMANDER
    if (appUser?.role === 'COMMANDER') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background p-4 font-mono">
                <Card className="w-full max-w-md border-[#00ff41]/30 bg-black/50 backdrop-blur">
                    <CardHeader className="text-center">
                        <CheckCircle className="mx-auto h-12 w-12 text-[#00ff41] mb-4" />
                        <CardTitle className="text-[#00ff41]">YA ERES COMMANDER</CardTitle>
                        <CardDescription>Tienes acceso completo al panel de administración</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Link href="/admin">
                            <Button className="w-full bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80">
                                <Shield className="mr-2 h-4 w-4" />
                                Ir al Panel Admin
                            </Button>
                        </Link>
                        <Link href="/">
                            <Button className="w-full" variant="outline">
                                Volver al Dashboard
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4 font-mono">
            <Card className="w-full max-w-md border-[#00f3ff]/30 bg-black/50 backdrop-blur">
                <CardHeader className="text-center border-b border-zinc-800 pb-6">
                    <Shield className="mx-auto h-12 w-12 text-[#00f3ff] mb-4" />
                    <CardTitle className="text-2xl font-bold text-white">
                        SETUP COMMANDER
                    </CardTitle>
                    <CardDescription className="text-[#00f3ff] font-mono text-xs">
                        {">"} PROTOCOLO_DE_PROMOCION_ADMIN
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                    <div className="space-y-2 text-sm text-zinc-400">
                        <p>Usuario actual: <span className="text-white">{appUser?.displayName}</span></p>
                        <p>Email: <span className="text-white">{appUser?.email}</span></p>
                        <p>Rol actual: <span className="text-amber-400">{appUser?.role}</span></p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs text-zinc-500 uppercase tracking-wider">
                            Secret Key (opcional si eres el primer admin)
                        </label>
                        <Input
                            type="password"
                            value={secretKey}
                            onChange={(e) => setSecretKey(e.target.value)}
                            placeholder="Ingresa ADMIN_SECRET_KEY"
                            className="bg-zinc-900 border-zinc-700 font-mono"
                        />
                    </div>

                    {message && (
                        <div className={`p-3 rounded text-sm ${
                            status === 'success' 
                                ? 'bg-[#00ff41]/10 text-[#00ff41] border border-[#00ff41]/30' 
                                : 'bg-[#ff0033]/10 text-[#ff0033] border border-[#ff0033]/30'
                        }`}>
                            {message}
                        </div>
                    )}

                    <Button
                        onClick={handlePromote}
                        disabled={status === 'loading'}
                        className="w-full bg-[#00f3ff] text-black hover:bg-[#00f3ff]/80 font-bold rounded-none"
                        size="lg"
                    >
                        {status === 'loading' ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                PROCESANDO...
                            </>
                        ) : (
                            <>
                                <Shield className="mr-2 h-4 w-4" />
                                [ PROMOVER_A_COMMANDER ]
                            </>
                        )}
                    </Button>

                    <Link href="/">
                        <Button className="w-full" variant="ghost">
                            Cancelar
                        </Button>
                    </Link>
                </CardContent>
            </Card>
        </div>
    );
}
