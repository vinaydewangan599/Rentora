import { useEffect, useRef } from "react";
import { useAuth } from "../../hooks/useAuth";

/**
 * Renders Google's own "Continue with Google" button using Google
 * Identity Services (the <script src="https://accounts.google.com/gsi/client">
 * loaded in index.html). When the user picks an account, Google calls
 * our `callback` with a signed ID token — we hand that straight to
 * useAuth().googleLogin, which posts it to POST /api/v1/auth/google.
 *
 * Because the GSI script loads with `async defer`, `window.google`
 * may not exist yet on mount — tryInit() polls briefly until it does.
 */
export default function GoogleAuthButton() {
  const buttonRef = useRef(null);
  const { googleLogin } = useAuth();

  useEffect(() => {
    let attempts = 0;
    let timeoutId;

    const tryInit = () => {
      if (window.google?.accounts?.id && buttonRef.current) {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: (response) => {
            googleLogin(response.credential);
          },
        });

        window.google.accounts.id.renderButton(buttonRef.current, {
          theme: "outline",
          size: "large",
          width: 380,
          text: "continue_with",
          shape: "rectangular",
        });
      } else if (attempts < 20) {
        attempts += 1;
        timeoutId = setTimeout(tryInit, 150);
      }
    };

    tryInit();

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={buttonRef} className="w-full flex justify-center" />;
}