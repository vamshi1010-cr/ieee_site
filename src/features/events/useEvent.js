import { useQuery } from "@tanstack/react-query";
import { getEvent } from "../../services/apiEvents";
import { useParams } from "react-router-dom";

export function useEvent() {
  const { id } = useParams();
  const {
    isLoading,
    data: event,
    error,
  } = useQuery({
    queryKey: ["event", id],
    queryFn: () => getEvent(id),
    retry: 1,
  });
  return { isLoading, event, error };
}
