import { debounce } from "lodash-es";
import AsyncSelect from "react-select/async";
import { searchDestinations, type Destination } from "@/service/destinations";

const loadDestinations = debounce(
  (query: string, callback: (destinations: Destination[]) => void) => {
    searchDestinations(query)
      .then(callback)
      .catch(() => callback([]));
  },
  300,
);

export const DestinationSearch = ({
  value,
  onChange,
}: {
  value: Destination | null;
  onChange: (destination: Destination | null) => void;
}) => (
  <AsyncSelect<Destination>
    inputId="destination"
    aria-label="Destination"
    placeholder="Search for a city or region"
    cacheOptions
    loadOptions={loadDestinations}
    value={value}
    onChange={onChange}
    noOptionsMessage={({ inputValue }) =>
      inputValue.trim().length < 2
        ? "Type at least two letters"
        : "No places found"
    }
  />
);
