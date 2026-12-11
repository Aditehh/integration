
export type BilingualText = {
    en: string | null;
    ne: string | null;
}
export type Person = {
    name: string;
    role: BilingualText;
    details: BilingualText;
}

export type Organization = {
    name: string;
    type: BilingualText;
    details: BilingualText;
}

export type Important_Date = {
    date: string;
    event: BilingualText;
    description: BilingualText;
}

export type Financial = {
    amount: string;
    currency: string | null;
    type: BilingualText;
    description: BilingualText;
}

export type KeyFacts = {
    fact: BilingualText;
    category: BilingualText;
}

export type JsonValue =
    string |
    boolean |
    number |
    null |
    JsonValue[] |
    { [key: string]: JsonValue }


export type ExtractionFields = {
    document_type: string | null;
    document_description: BilingualText;
    people: Person[];
    organizations: Organization[];
    important_dates: Important_Date[];
    financial_information: Financial[];
    key_facts: KeyFacts[];
    document_specific_information: {
        [key: string]: JsonValue;
    };
}
