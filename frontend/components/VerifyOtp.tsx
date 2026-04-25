"use client";
import { Lock, ArrowRight, Loader2, ChevronLeft } from "lucide-react";
import { redirect, useRouter, useSearchParams } from "next/navigation";
import React, { use, useEffect, useRef } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useAppData, user_service } from "@/context/AppContext";
import Loading from "./Loading";
import toast from "react-hot-toast";

const VerifyOtp = () => {
    const {
        isAuth,
        setIsAuth,
        setUser,
        loading: userLoading,
        fetchChats,
        fetchUsers,
    } = useAppData();
    const [otp, setOtp] = React.useState<string[]>(["", "", "", "", "", ""]);
    const [error, setError] = React.useState<string>("");
    const [loading, setLoading] = React.useState<boolean>(false);
    const [resendLoading, setResendLoading] = React.useState<boolean>(false);
    const [timer, setTimer] = React.useState<number>(30);
    const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
    const router = useRouter();
    const searchParams = useSearchParams();
    const email: string = searchParams.get("email") || "";

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    useEffect(() => {
        if (!userLoading) {
            inputRefs.current[0]?.focus();
        }
    }, [userLoading]);

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        setLoading(true);
        const otpString = otp.join("");
        if (otpString.length < 6) {
            setError("Please enter all 6-digits of the OTP");
            setLoading(false);
            return;
        }
        try {
            const { data } = await axios.post(`${user_service}/api/v1/verify`, {
                email,
                otp: otpString,
            });
            toast.success((data as any).message);
            Cookies.set("token", (data as { token: string }).token, {
                expires: 15,
                secure: true,
                path: "/",
            });
            setOtp(["", "", "", "", "", ""]);
            inputRefs.current[0]?.focus();
            setUser((data as any).user);
            setIsAuth(true);
            fetchChats();
            fetchUsers();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async (): Promise<void> => {
        setResendLoading(true);
        setError("");
        try {
            const { data } = await axios.post(`${user_service}/api/v1/login`, {
                email,
            });
            toast.success((data as any).message);
            setTimer(30);
        } catch (error) {
            toast.error("Failed to resend OTP. Please try again.");
        } finally {
            setResendLoading(false);
        }
    };

    const handleInputChange = (index: number, value: string): void => {
        if (value.length > 1) return;
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        setError("");
        if (value && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (
        index: number,
        e: React.KeyboardEvent<HTMLDivElement>
    ): void => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>): void => {
        const pastedData = e.clipboardData.getData("text");
        const digit = pastedData.replace(/\D/g, "").slice(0, 6);
        if (digit.length === 6) {
            setOtp(digit.split(""));
            inputRefs.current[5]?.focus();
        }
    };

    if (isAuth) {
        redirect("/chat");
    }

    if (userLoading) {
        return <Loading />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-950 to-black flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                <div className="bg-gray-900/80 backdrop-blur-sm border border-gray-800 rounded-xl p-8 shadow-xl">
                    <div className="text-center mb-8 relative">
                        <button
                            className="absolute top-0 left-0 text-gray-400 p-2 hover:text-white transition-colors duration-200"
                            onClick={() => router.push("/login")}>
                            <ChevronLeft className="w-8 h-8" />
                        </button>
                        <div className="mx-auto w-20 h-20 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center mb-6 shadow-lg">
                            <Lock size={40} className="text-white" />
                        </div>
                        <h1 className="text-4xl font-bold text-white mb-3">
                            Verify your Email
                        </h1>
                        <p className="text-gray-400">
                            We have sent a 6-digit verification code to{" "}
                            <span className="text-emerald-400 font-medium">
                                {email}
                            </span>
                        </p>
                    </div>
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-center text-sm font-medium text-gray-300 mb-2">
                                Enter your 6-digit OTP here
                            </label>
                            <div className="flex justify-center space-x-3">
                                {otp.map((data, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        maxLength={1}
                                        value={data}
                                        onChange={(e) =>
                                            handleInputChange(
                                                index,
                                                e.target.value
                                            )
                                        }
                                        onKeyDown={(e) =>
                                            handleKeyDown(index, e)
                                        }
                                        onPaste={
                                            index === 0
                                                ? handlePaste
                                                : undefined
                                        }
                                        ref={(el: HTMLInputElement | null) => {
                                            inputRefs.current[index] = el;
                                        }}
                                        className="w-12 h-12 text-center text-xl font-bold rounded-lg border border-gray-700 bg-gray-800/50 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all"
                                    />
                                ))}
                            </div>
                        </div>
                        {error && (
                            <div className="bg-gradient-to-r from-red-600/20 to-red-700/20 border border-red-600/30 rounded-lg p-3">
                                <p className="text-red-300 text-sm text-center">
                                    {error}
                                </p>
                            </div>
                        )}
                        <button
                            type="submit"
                            className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-3 px-4 rounded-lg hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                            disabled={loading}>
                            {loading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Verifying...</span>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-2">
                                    <span>Verify</span>
                                    <ArrowRight className="w-5 h-5" />
                                </div>
                            )}
                        </button>
                    </form>
                    <div className="mt-6 text-center">
                        <p className="text-gray-500 text-sm mb-2">
                            Didn't receive the code?{" "}
                        </p>
                        {timer > 0 ? (
                            <p className="text-emerald-400 text-sm">
                                Resend code in <span>{timer}s</span>
                            </p>
                        ) : (
                            <button
                                className="text-emerald-400 hover:text-emerald-300 font-medium text-sm disabled:opacity-50 transition-colors duration-200"
                                disabled={resendLoading}
                                onClick={handleResendOtp}>
                                {resendLoading ? "Sending" : "Resend Code"}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VerifyOtp;
