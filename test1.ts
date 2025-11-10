import { snakeCase } from 'change-case';
import { isObject, isArray } from 'lodash-es';

/**
 * Removes properties from object with undefined value, and transforms
 * keys to snake case.
 * @param obj Object to transform
 * @param attributesToKeep Array of whitelisted keys. If empty or undefined all keys will be iterated.
 * @returns {object} Returns a new object with snake case properties without undefined
 * values.
 */
export function mapObjectToJson(
    obj: object,
    attributesToKeep: string[]
): object {
  const responseObj = mapExistingKeys(obj, attributesToKeep);
  return transformKeys(responseObj, (key) => snakeCase(key));
}

/**
 * Creates a new object from original one where each key is whitelisted and has a value.
 * @param obj Object to iterate
 * @param attributesToKeep Array of whitelisted keys. If empty or undefined all keys will be iterated.
 * @returns New object with key/value pairs where keys are whitelisted and value exists
 */
export function mapExistingKeys(
    obj: any,
    attributesToKeep?: string[],
) {
  const attributes = {};
  return returnKeysForExistingValues(obj, attributesToKeep)
      .reduce((attrs, v) => {
        const value: any = obj[v];
        if (isArray(value)) {
            attrs[v] = value.map((element) => {
              return isObject(element) ?  _mapNestedObject(element) : element;
            });
        } else if (isObject(value)) {
            attrs[v] = _mapNestedObject(value);
        } else {
            attrs[v] = value;
        }

        return attrs;
      }, attributes);
}

function _mapNestedObject(obj: any) {
  const objToMap = obj?.toJSON ? obj.toJSON() : obj;
  const attributesToKeep = obj?.whitelistedKeys ?? [];
  return mapExistingKeys(objToMap, attributesToKeep);
}

/**
 * Returns keys from the object that have values and are whitelisted.
 * @param obj Object to search
 * @param attributesToKeep Array of whitelisted keys. If empty or undefined all keys will be iterated.
 * @returns Array of keys that have values
 */
function returnKeysForExistingValues(obj: object, attributesToKeep?: string[]) {
    return Object.keys(obj)
        .filter((key: string) => {
          const isValueDefined = key != undefined &&
            (
                attributesToKeep == undefined ||
                attributesToKeep == null ||
                attributesToKeep.length == 0 ||
                attributesToKeep.indexOf(key) > -1
            ) &&
            obj[key] !== undefined &&
            obj[key] !== null;

          if (!isValueDefined) {
            return false;
          }

          let hasValues = true;
          if (!isArray(obj[key]) && isObject(obj[key])) {
            const attributesToKeep = (obj[key] as any)?.whitelistedKeys ?? [];
            const keysToKeep = returnKeysForExistingValues(obj[key], attributesToKeep);
            hasValues = keysToKeep.length > 0;
          }

          return hasValues;
        });
}

/**
 * Iterates over all keys in the object, including nested ones, and applies
 * given transformation on each key.
 * @param obj Object to iterate
 * @param transformation Transformation method that maps given key to differnet one
 * @returns New object with transformed keys
 */
function transformKeys(obj: any, transformation: (string) => string) {
    if (!isObject(obj)) {
      return obj;
    }

    return Object.keys(obj)
        .reduce((newObj, key) => {
          const element = obj[key];
          let value;
          if (isArray(element)) {
            value = element.map((value) => {
              return transformKeys(value, transformation);
            });
          } else if (isObject(element)) {
            value = transformKeys(element, transformation);
          } else {
            value = element;
          }

          newObj[transformation(key)] = value;
          return newObj;
        }, {});
};