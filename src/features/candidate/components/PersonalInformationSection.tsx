import {
  AutocompleteFormField,
  DateField,
  RichTextField,
  TextFormField,
} from "@/src/components/common/AppFormField";
import conutry from "@/src/data/countries.json";
import city from "@/src/data/cambodia-provinces.json";

export default function PersonalInformationSection() {
  const countryOptions = conutry.map((country) => country.name);
  const cityOptions = city.map((city) => city.name);

  return (
    <div className="contents col-span-12 lg:block lg:col-span-12 lg:space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <TextFormField
          name="name"
          label={"fullName"}
          placeholder="e.g. John Doe"
        />

        <AutocompleteFormField
          name="gender"
          label="Gender"
          options={["Male", "Female"]}
          multiple={false}
        />

        <TextFormField
          name="contactNumber"
          label="Phone"
          placeholder="e.g. 1234567890"
        />

        <TextFormField
          name="email"
          type="email"
          label="Email"
          placeholder="e.g. example@example.com"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <DateField name="dateOfBirth" label="Date of birth" />

        <AutocompleteFormField
          name="country"
          label="Country"
          options={countryOptions}
          multiple={false}
        />
        <AutocompleteFormField
          name="city"
          label="City"
          options={cityOptions}
          multiple={false}
        />

        <AutocompleteFormField
          name="industry"
          label="Industry"
          options={["Information Technology", "Finance", "Banking", "Health"]}
          multiple={false}
        />
      </div>
      <div className="grid grid-cols-1 gap-4">
        <TextFormField
          name="address"
          label="Address"
          placeholder="e.g. 123 Main St"
        />
      </div>

      <div className="flex flex-col lg:flex-row items-end gap-4 rounded-none">
        <div className="flex-1 w-full ">
          <RichTextField name="description" placeholder="Describe yourself" />
        </div>
      </div>
    </div>
  );
}
