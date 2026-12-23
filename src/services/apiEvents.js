import supabase from "./supabase";

export async function getEvents() {
  let { data: events, error } = await supabase
    .from("events")
    .select("*")
    .order("date", { ascending: false });
  if (error) throw new Error(error.message);
  return events;
}

export async function getEvent(id) {
  const { data, error } = await supabase.from("events").select("*").eq("id", id).single();

  if (error) {
    console.error(error);
    throw new Error("Event not found");
  }

  return data;
}

export async function createEvent(event) {
  const imageUrls = []; // Array to store the URLs of uploaded images

  // 1. Upload each image into storage
  for (const imageFile of event.image) {
    // Generate a random image name
    const imageName = `${Math.random()}-${imageFile.name}`.replaceAll("/", "");

    // Upload image to storage
    const { error: storageError } = await supabase.storage
      .from("event-images")
      .upload(imageName, imageFile);

    if (storageError) {
      console.error(storageError);
      throw new Error("Image upload failed");
    }

    // Construct image URL
    const imageUrl = `https://guhpbznkeeoorjrobehr.supabase.co/storage/v1/object/public/event-images/${imageName}`;
    imageUrls.push(imageUrl);
  }

  // 2. Insert the event data with image URLs into the "events" table
  const { data, error: insertError } = await supabase
    .from("events")
    .insert([{ ...event, image: imageUrls.join("--") }])
    .select();

  if (insertError) {
    console.error(insertError);
    throw new Error("Event could not be created");
  }

  return data;
}

export async function deleteEvent(id) {
  const { data, error } = await supabase.from("events").delete().eq("id", id);

  if (error) {
    console.error(error);
    throw new Error("Events could not be deleted");
  }

  return data;
}
