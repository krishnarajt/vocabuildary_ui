import "./globals.css";

export const metadata = {
  title: "Vocabuildary",
  description: "Vocabuildary reminder control surface",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
