import "./globals.css";
import "../components/pages/CommissionRequestPage.css"
import "../components/pages/CostBuildPage.css"
import "../components/pages/LoginPage.css"
import "../components/pages/PrintQueuePage.css"
import "../components/pages/Profile.css"
import "../components/pages/RegisterPage.css"
import "../components/pages/SavedBuilds.css"
import "../components/pages/ShopListingPage.css"
import "../components/pages/ShopPage.css"
import { Toaster } from "../components/ui/sonner";  

import Providers from "./providers";
import NavShell from "../components/NavShell"; // adjust path if needed

export const metadata = {
    title: "PrintCost",
    description: "Calculate and manage 3D printing costs",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
     <body>
        <Providers>
          <NavShell>{children}</NavShell>
         <Toaster
            toastOptions={{
              classNames: {
                success: "build-toast-success",
              },
            }}
          />
        </Providers>  
      </body>
    </html>
  );
}