const STORAGE_KEY = "lassupernenas-travel-plan";
const tripForm = document.querySelector("#trip-form");
const activityForm = document.querySelector("#activity-form");
const itineraryList = document.querySelector("#itinerary-list");

function readPlan() {
  try {
    const savedPlan = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      trip: savedPlan?.trip ?? { destination: "", startDate: "", endDate: "" },
      activities: Array.isArray(savedPlan?.activities) ? savedPlan.activities : [],
    };
  } catch (error) {
    console.error("Could not read the saved travel plan.", error);
    return {
      trip: { destination: "", startDate: "", endDate: "" },
      activities: [],
    };
  }
}

let plan = readPlan();

function savePlan() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
  } catch (error) {
    console.error("Could not save the travel plan.", error);
  }
}

function renderActivities() {
  itineraryList.replaceChildren();

  for (const [index, activity] of plan.activities.entries()) {
    const item = document.createElement("li");
    const details = document.createElement("p");
    const name = document.createElement("strong");
    const removeButton = document.createElement("button");

    name.textContent = activity.name;
    details.append(name);
    if (activity.date) details.append(` — ${activity.date}`);
    if (activity.notes) details.append(`: ${activity.notes}`);

    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => {
      plan.activities.splice(index, 1);
      savePlan();
      renderActivities();
    });

    item.append(details, removeButton);
    itineraryList.append(item);
  }
}

tripForm.elements.destination.value = plan.trip.destination;
tripForm.elements.startDate.value = plan.trip.startDate;
tripForm.elements.endDate.value = plan.trip.endDate;
renderActivities();

tripForm.addEventListener("submit", (event) => {
  event.preventDefault();
  plan.trip = {
    destination: tripForm.elements.destination.value.trim(),
    startDate: tripForm.elements.startDate.value,
    endDate: tripForm.elements.endDate.value,
  };
  savePlan();
});

activityForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(activityForm);
  plan.activities.push({
    name: formData.get("activity").trim(),
    date: formData.get("date"),
    notes: formData.get("notes").trim(),
  });
  savePlan();
  renderActivities();
  activityForm.reset();
  activityForm.elements.activity.focus();
});
