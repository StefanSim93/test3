import { snakeCase } from "change-case";

export function camelCaseWithDotsToSnakeCase(text: string) {
    return text.split('.').reduce((accumulator, v, i, arr) => {
        const value = snakeCase(v);
        return i < arr.length - 1 ?
            `${accumulator}${value}.` : `${accumulator}${value}`;
        },
        ''
    );
}