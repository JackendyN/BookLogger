export interface Book {
    "book-id": number;
    "book-name": string;
    "author-name": string;
    reading: boolean;
    cover?: string;
    "cover-public-id"?: string;
}

export interface BoughtBook extends Book {
    obtained: "bought";
    "date-bought": Date;
    "bought-from"?: string;
}

export interface BorrowedBook extends Book {
    obtained: "borrowed";
    "date-borrowed": Date;
    returned: boolean;
    "date-due"?: Date;
    "date-returned"?: Date;
    "borrowed-from"?: string;
}

export interface FutureBook {
    "book-id": number;
    "book-name": string;
    "author-name": string;
    cover?: string;
    "cover-public-id"?: string;
    obtaining: "borrowing" | "owning";
    location?: string;
}

export interface OnlineCover {
    url: string,
    "cover-public-id": string;
}

export type CurrentBook = BoughtBook | BorrowedBook;