# DTO Construction via `::from()`

Construct every `spatie/laravel-data` DTO with `SomeData::from($source)`. Do not add named creation methods such as `fromModel()` or `fromOrder()`.

`Data::from()` already creates a DTO from arrays, requests, models, and other supported sources. A named construction path makes the ordinary mapping look exceptional,
duplicates a package capability, and makes callers learn a DTO-specific API. Keep construction consistent so readers always find the source-to-DTO mapping at
`Data::from()`.

**Rules:**

- **Construct with `SomeData::from($source)` at every callsite.** Do not call or add a named `from<Type>()` method such as `SomeData::fromOrder($order)`.
- **Do not add a hand-written pass-through constructor or named creation method.** Default `::from()` hydration, plus any `#[MapInputName(...)]` input mapper, fills the
  DTO's typed properties without duplicate mapping logic.
- **When a `JsonResource` derives its representation from a DTO, build the DTO once and read its typed properties.** `$dto =
  SomeData::from($model);` then read `$dto->someProp` — one `::from()` per `JsonResource`, no second source-to-structure mapping alongside it. A `JsonResource`, not the DTO,
  produces the HTTP response. Reading typed DTO properties makes a renamed or removed DTO field a static-analysis failure, which closes the type drift the DTO exists to prevent
  (relevant whenever the DTO is also the generated-client-type source via `#[TypeScript]` — see [Eloquent vs DTO](./eloquent-vs-dto.md)).

**Example:**

```php
// Good — default ::from() and the input mapper hydrate this DTO.
#[MapInputName(SnakeCaseMapper::class)]
class ContactData extends Data
{
    public int $id;
    public string $name;
    public string $emailAddress;   // <- filled from `email_address` by SnakeCaseMapper
}

// Good — transformer builds the DTO once with ::from(), then reads typed properties (drift guard).
class ContactResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $dto = ContactData::from($this->resource);

        return [
            "id" => $dto->id,
            "name" => $dto->name,
            "email_address" => $dto->emailAddress,
        ];
    }
}

// Bad — a DTO-specific construction API duplicates Data::from().
$dto = ContactData::fromContact($contact);
```

> Severity for plan review: **WARN**.
