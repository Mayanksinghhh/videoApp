import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme-context";
import { AuthProvider } from "@/lib/auth-context";



export const metadata = {
  title: "StreamPro - Modern Video Platform",
  description: "A modern video sharing platform with advanced features",
    generator: 'v0.app'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
      >
        <ThemeProvider>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
