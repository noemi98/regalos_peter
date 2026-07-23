import type { Metadata } from "next";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "./globals.css";
import {
  ColorSchemeScript,
  MantineProvider,
  mantineHtmlProps,
  createTheme,
} from "@mantine/core";
import { Notifications } from "@mantine/notifications";

const theme = createTheme({
  primaryColor: "red",
  fontFamily: "'Bangers', 'Segoe UI', sans-serif",
  headings: {
    fontFamily: "'Bangers', 'Segoe UI', sans-serif",
  },
  colors: {
    red: [
      "#ffe3e3",
      "#ffb3b3",
      "#ff8080",
      "#ff4d4d",
      "#ff1a1a",
      "#e60000",
      "#cc0000",
      "#b30000",
      "#990000",
      "#800000",
    ],
  },
});

export const metadata: Metadata = {
  title: "Regalos para Peter Parker",
  description: "La cartera de regalos con temática Spider-Man",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript defaultColorScheme="dark" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bangers&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <MantineProvider theme={theme} defaultColorScheme="dark">
          <Notifications position="top-right" />
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}
