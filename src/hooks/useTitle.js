import { useEffect } from "react";

const HOME_TITLE = document.title;

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | IEEE CBIT` : HOME_TITLE;
  }, [title]);
}
