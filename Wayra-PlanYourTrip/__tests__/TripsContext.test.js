import { renderHook, act } from "@testing-library/react-native";
import { TripsProvider, useTrips } from "../Context/TripsContext";

const wrapper = ({ children }) => <TripsProvider>{children}</TripsProvider>;

const makeTrip = (id, where = "Germany") => ({
  id,
  where,
  fromDate: "01.06.2025",
  toDate: "14.06.2025",
  description: "Summer trip",
});

describe("TripsContext", () => {
  it("starts with no trips", () => {
    const { result } = renderHook(() => useTrips(), { wrapper });
    expect(result.current.trips).toEqual([]);
  });

  it("addTrip adds a trip", async () => {
    const { result } = renderHook(() => useTrips(), { wrapper });
    await act(async () => result.current.addTrip(makeTrip("1")));
    expect(result.current.trips).toHaveLength(1);
    expect(result.current.trips[0].where).toBe("Germany");
  });

  it("addTrip appends multiple trips", async () => {
    const { result } = renderHook(() => useTrips(), { wrapper });
    await act(async () => result.current.addTrip(makeTrip("1", "Germany")));
    await act(async () => result.current.addTrip(makeTrip("2", "Japan")));
    expect(result.current.trips).toHaveLength(2);
  });

  it("removeTrip removes the correct trip", async () => {
    const { result } = renderHook(() => useTrips(), { wrapper });
    await act(async () => result.current.addTrip(makeTrip("1", "Germany")));
    await act(async () => result.current.addTrip(makeTrip("2", "Japan")));
    await act(async () => result.current.removeTrip("1"));
    expect(result.current.trips).toHaveLength(1);
    expect(result.current.trips[0].where).toBe("Japan");
  });

  it("removeTrip on unknown id does nothing", async () => {
    const { result } = renderHook(() => useTrips(), { wrapper });
    await act(async () => result.current.addTrip(makeTrip("1")));
    await act(async () => result.current.removeTrip("nonexistent"));
    expect(result.current.trips).toHaveLength(1);
  });

  it("updateTrip updates only the specified fields", async () => {
    const { result } = renderHook(() => useTrips(), { wrapper });
    await act(async () => result.current.addTrip(makeTrip("1", "Germany")));
    await act(async () =>
      result.current.updateTrip("1", { where: "Austria", description: "Updated" })
    );
    expect(result.current.trips[0].where).toBe("Austria");
    expect(result.current.trips[0].description).toBe("Updated");
    expect(result.current.trips[0].fromDate).toBe("01.06.2025");
  });

  it("updateTrip does not affect other trips", async () => {
    const { result } = renderHook(() => useTrips(), { wrapper });
    await act(async () => result.current.addTrip(makeTrip("1", "Germany")));
    await act(async () => result.current.addTrip(makeTrip("2", "Japan")));
    await act(async () => result.current.updateTrip("1", { where: "Austria" }));
    expect(result.current.trips[1].where).toBe("Japan");
  });
});