import Link from "next/link";
import { Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="w-full bg-white/60 border-t border-beige/30 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Heart className="h-5 w-5 text-softbrown" />
              <span className="text-lg font-semibold font-serif text-textdark">Companion</span>
            </div>
            <p className="text-sm text-textdark/70">
              Your 24/7 judgment-free ally for mental wellness and support.
            </p>
          </div>

          <div>
            <h3 className="font-semibold text-textdark mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/dashboard" className="text-textdark/70 hover:text-bluegrey transition-smooth">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/wellness" className="text-textdark/70 hover:text-bluegrey transition-smooth">
                  Wellness Activities
                </Link>
              </li>
              <li>
                <Link href="/profile" className="text-textdark/70 hover:text-bluegrey transition-smooth">
                  Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-textdark mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/chat" className="text-textdark/70 hover:text-bluegrey transition-smooth">
                  Get Help
                </Link>
              </li>
              <li>
                <Link href="/appointment" className="text-textdark/70 hover:text-bluegrey transition-smooth">
                  Book Appointment
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-beige/30 text-center text-sm text-textdark/60">
          <p>© {new Date().getFullYear()} Companion. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

