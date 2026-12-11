/** Site spec schema: one JSON file per site, zod-validated. Unknown fields are stripped. */
import { z } from "zod";
export declare const RequestSchema: z.ZodObject<{
    method: z.ZodString;
    url: z.ZodString;
    headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
        [k: string]: string;
    }, Record<string, string>>>;
    body: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
/** A derived slot's lookup: the earlier request of the page that answers with the value, filled from the op's params. */
export declare const LookupSchema: z.ZodObject<{
    request: z.ZodObject<{
        method: z.ZodString;
        url: z.ZodString;
        headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
            [k: string]: string;
        }, Record<string, string>>>;
        body: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
        param: z.ZodOptional<z.ZodString>;
        ref: z.ZodOptional<z.ZodString>;
        at: z.ZodArray<z.ZodString>;
        template: z.ZodOptional<z.ZodString>;
        transform: z.ZodOptional<z.ZodEnum<{
            "strip-quotes": "strip-quotes";
            "url-decode": "url-decode";
        }>>;
        escape: z.ZodOptional<z.ZodEnum<{
            json: "json";
            url: "url";
        }>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const SlotSchema: z.ZodObject<{
    param: z.ZodOptional<z.ZodString>;
    ref: z.ZodOptional<z.ZodString>;
    at: z.ZodArray<z.ZodString>;
    template: z.ZodOptional<z.ZodString>;
    transform: z.ZodOptional<z.ZodEnum<{
        "strip-quotes": "strip-quotes";
        "url-decode": "url-decode";
    }>>;
    escape: z.ZodOptional<z.ZodEnum<{
        json: "json";
        url: "url";
    }>>;
    gen: z.ZodOptional<z.ZodLiteral<"uuid">>;
    from: z.ZodOptional<z.ZodObject<{
        request: z.ZodObject<{
            method: z.ZodString;
            url: z.ZodString;
            headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                [k: string]: string;
            }, Record<string, string>>>;
            body: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
            param: z.ZodOptional<z.ZodString>;
            ref: z.ZodOptional<z.ZodString>;
            at: z.ZodArray<z.ZodString>;
            template: z.ZodOptional<z.ZodString>;
            transform: z.ZodOptional<z.ZodEnum<{
                "strip-quotes": "strip-quotes";
                "url-decode": "url-decode";
            }>>;
            escape: z.ZodOptional<z.ZodEnum<{
                json: "json";
                url: "url";
            }>>;
        }, z.core.$strip>>>;
    }, z.core.$strip>>;
    path: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const VolatileSchema: z.ZodObject<{
    at: z.ZodArray<z.ZodString>;
    shape: z.ZodObject<{
        charset: z.ZodEnum<{
            base64: "base64";
            base64url: "base64url";
            digits: "digits";
            hex: "hex";
        }>;
        length: z.ZodNumber;
    }, z.core.$strip>;
    anchor: z.ZodString;
}, z.core.$strip>;
export declare const TriggerStepSchema: z.ZodObject<{
    action: z.ZodEnum<{
        click: "click";
        fill: "fill";
        goto: "goto";
        press: "press";
        wait: "wait";
    }>;
    selector: z.ZodOptional<z.ZodString>;
    value: z.ZodOptional<z.ZodString>;
    ms: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
/** A confirm() a write's learning accepted: the step it came at (-1: before the first) and its digest (confirm.ts). */
export declare const ConfirmSchema: z.ZodObject<{
    step: z.ZodNumber;
    digest: z.ZodString;
}, z.core.$strip>;
/** Stable request identity only. Never a queryId/doc_id/hash. */
export declare const MatchSchema: z.ZodObject<{
    method: z.ZodOptional<z.ZodString>;
    host: z.ZodOptional<z.ZodString>;
    path: z.ZodOptional<z.ZodString>;
    operationName: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const TriggerSchema: z.ZodObject<{
    url: z.ZodString;
    steps: z.ZodOptional<z.ZodArray<z.ZodObject<{
        action: z.ZodEnum<{
            click: "click";
            fill: "fill";
            goto: "goto";
            press: "press";
            wait: "wait";
        }>;
        selector: z.ZodOptional<z.ZodString>;
        value: z.ZodOptional<z.ZodString>;
        ms: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>>;
    softFrom: z.ZodOptional<z.ZodString>;
    confirms: z.ZodOptional<z.ZodArray<z.ZodObject<{
        step: z.ZodNumber;
        digest: z.ZodString;
    }, z.core.$strip>>>;
    companions: z.ZodOptional<z.ZodArray<z.ZodObject<{
        method: z.ZodOptional<z.ZodString>;
        host: z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
        operationName: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
export declare const HtmlRecipeSchema: z.ZodObject<{
    items: z.ZodString;
    fields: z.ZodRecord<z.ZodString, z.ZodString>;
    empty: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const ResponseSchema: z.ZodObject<{
    format: z.ZodDefault<z.ZodEnum<{
        embedded: "embedded";
        html: "html";
        json: "json";
    }>>;
    contentType: z.ZodOptional<z.ZodString>;
    xssiPrefix: z.ZodOptional<z.ZodString>;
    extract: z.ZodOptional<z.ZodString>;
    pick: z.ZodOptional<z.ZodArray<z.ZodString>>;
    shape: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    html: z.ZodOptional<z.ZodObject<{
        items: z.ZodString;
        fields: z.ZodRecord<z.ZodString, z.ZodString>;
        empty: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    embedded: z.ZodOptional<z.ZodObject<{
        regex: z.ZodString;
    }, z.core.$strip>>;
    key: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const ParamSchema: z.ZodObject<{
    name: z.ZodString;
    type: z.ZodDefault<z.ZodEnum<{
        array: "array";
        boolean: "boolean";
        number: "number";
        object: "object";
        string: "string";
    }>>;
    required: z.ZodDefault<z.ZodBoolean>;
    description: z.ZodOptional<z.ZodString>;
    example: z.ZodOptional<z.ZodUnknown>;
    default: z.ZodOptional<z.ZodUnknown>;
    pattern: z.ZodOptional<z.ZodString>;
    hint: z.ZodOptional<z.ZodString>;
    enum: z.ZodOptional<z.ZodArray<z.ZodString>>;
    min: z.ZodOptional<z.ZodNumber>;
    max: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
/** A call a human confirmed, and what the site answers it with: data, no data, or a refusal of the args. */
export declare const CheckSchema: z.ZodObject<{
    args: z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean]>>;
    expect: z.ZodEnum<{
        empty: "empty";
        input: "input";
        result: "result";
    }>;
    purpose: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
/** How a read's list continues: the param that takes the next page, and where the answer says what that is. */
export declare const PagingSchema: z.ZodObject<{
    param: z.ZodString;
    next: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
/**
 * How a write's call proves it landed: one read of the same site, run once after the write was sent.
 * Every value may hold `{writeParam}`, filled from the write's args. A local spec names the read
 * (`op`); a shared one carries its request (`read`), since an upload holds one op. The outer objects
 * are strict, so neither shape passes for the other.
 */
export declare const ReadbackSchema: z.ZodUnion<readonly [z.ZodObject<{
    op: z.ZodString;
    args: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    find: z.ZodOptional<z.ZodObject<{
        field: z.ZodString;
        equals: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strict>, z.ZodObject<{
    read: z.ZodObject<{
        name: z.ZodString;
        request: z.ZodObject<{
            method: z.ZodString;
            url: z.ZodString;
            headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                [k: string]: string;
            }, Record<string, string>>>;
            body: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
            param: z.ZodOptional<z.ZodString>;
            ref: z.ZodOptional<z.ZodString>;
            at: z.ZodArray<z.ZodString>;
            template: z.ZodOptional<z.ZodString>;
            transform: z.ZodOptional<z.ZodEnum<{
                "strip-quotes": "strip-quotes";
                "url-decode": "url-decode";
            }>>;
            escape: z.ZodOptional<z.ZodEnum<{
                json: "json";
                url: "url";
            }>>;
            gen: z.ZodOptional<z.ZodLiteral<"uuid">>;
            from: z.ZodOptional<z.ZodObject<{
                request: z.ZodObject<{
                    method: z.ZodString;
                    url: z.ZodString;
                    headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                        [k: string]: string;
                    }, Record<string, string>>>;
                    body: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>;
                slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    param: z.ZodOptional<z.ZodString>;
                    ref: z.ZodOptional<z.ZodString>;
                    at: z.ZodArray<z.ZodString>;
                    template: z.ZodOptional<z.ZodString>;
                    transform: z.ZodOptional<z.ZodEnum<{
                        "strip-quotes": "strip-quotes";
                        "url-decode": "url-decode";
                    }>>;
                    escape: z.ZodOptional<z.ZodEnum<{
                        json: "json";
                        url: "url";
                    }>>;
                }, z.core.$strip>>>;
            }, z.core.$strip>>;
            path: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        volatile: z.ZodDefault<z.ZodArray<z.ZodObject<{
            at: z.ZodArray<z.ZodString>;
            shape: z.ZodObject<{
                charset: z.ZodEnum<{
                    base64: "base64";
                    base64url: "base64url";
                    digits: "digits";
                    hex: "hex";
                }>;
                length: z.ZodNumber;
            }, z.core.$strip>;
            anchor: z.ZodString;
        }, z.core.$strip>>>;
        trigger: z.ZodObject<{
            url: z.ZodString;
            steps: z.ZodOptional<z.ZodArray<z.ZodObject<{
                action: z.ZodEnum<{
                    click: "click";
                    fill: "fill";
                    goto: "goto";
                    press: "press";
                    wait: "wait";
                }>;
                selector: z.ZodOptional<z.ZodString>;
                value: z.ZodOptional<z.ZodString>;
                ms: z.ZodOptional<z.ZodNumber>;
            }, z.core.$strip>>>;
            softFrom: z.ZodOptional<z.ZodString>;
            confirms: z.ZodOptional<z.ZodArray<z.ZodObject<{
                step: z.ZodNumber;
                digest: z.ZodString;
            }, z.core.$strip>>>;
            companions: z.ZodOptional<z.ZodArray<z.ZodObject<{
                method: z.ZodOptional<z.ZodString>;
                host: z.ZodOptional<z.ZodString>;
                path: z.ZodOptional<z.ZodString>;
                operationName: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>>;
        }, z.core.$strip>;
        match: z.ZodDefault<z.ZodObject<{
            method: z.ZodOptional<z.ZodString>;
            host: z.ZodOptional<z.ZodString>;
            path: z.ZodOptional<z.ZodString>;
            operationName: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        response: z.ZodDefault<z.ZodObject<{
            format: z.ZodDefault<z.ZodEnum<{
                embedded: "embedded";
                html: "html";
                json: "json";
            }>>;
            contentType: z.ZodOptional<z.ZodString>;
            xssiPrefix: z.ZodOptional<z.ZodString>;
            extract: z.ZodOptional<z.ZodString>;
            pick: z.ZodOptional<z.ZodArray<z.ZodString>>;
            shape: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            html: z.ZodOptional<z.ZodObject<{
                items: z.ZodString;
                fields: z.ZodRecord<z.ZodString, z.ZodString>;
                empty: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>;
            embedded: z.ZodOptional<z.ZodObject<{
                regex: z.ZodString;
            }, z.core.$strip>>;
            key: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        params: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodDefault<z.ZodEnum<{
                array: "array";
                boolean: "boolean";
                number: "number";
                object: "object";
                string: "string";
            }>>;
            required: z.ZodDefault<z.ZodBoolean>;
            description: z.ZodOptional<z.ZodString>;
            example: z.ZodOptional<z.ZodUnknown>;
            default: z.ZodOptional<z.ZodUnknown>;
            pattern: z.ZodOptional<z.ZodString>;
            hint: z.ZodOptional<z.ZodString>;
            enum: z.ZodOptional<z.ZodArray<z.ZodString>>;
            min: z.ZodOptional<z.ZodNumber>;
            max: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>>>;
        public: z.ZodOptional<z.ZodArray<z.ZodString>>;
        minTier: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>]>>;
        learnedLoggedIn: z.ZodDefault<z.ZodBoolean>;
        paging: z.ZodOptional<z.ZodObject<{
            param: z.ZodString;
            next: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    args: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
    find: z.ZodOptional<z.ZodObject<{
        field: z.ZodString;
        equals: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strict>]>;
/** A selected result item's field supplies an arg of another operation on this site. */
export declare const OperationLinkSchema: z.ZodObject<{
    from: z.ZodString;
    to: z.ZodObject<{
        op: z.ZodString;
        arg: z.ZodString;
    }, z.core.$strip>;
    transform: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const OperationSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    request: z.ZodObject<{
        method: z.ZodString;
        url: z.ZodString;
        headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
            [k: string]: string;
        }, Record<string, string>>>;
        body: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>;
    slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
        param: z.ZodOptional<z.ZodString>;
        ref: z.ZodOptional<z.ZodString>;
        at: z.ZodArray<z.ZodString>;
        template: z.ZodOptional<z.ZodString>;
        transform: z.ZodOptional<z.ZodEnum<{
            "strip-quotes": "strip-quotes";
            "url-decode": "url-decode";
        }>>;
        escape: z.ZodOptional<z.ZodEnum<{
            json: "json";
            url: "url";
        }>>;
        gen: z.ZodOptional<z.ZodLiteral<"uuid">>;
        from: z.ZodOptional<z.ZodObject<{
            request: z.ZodObject<{
                method: z.ZodString;
                url: z.ZodString;
                headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                    [k: string]: string;
                }, Record<string, string>>>;
                body: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>;
            slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
                param: z.ZodOptional<z.ZodString>;
                ref: z.ZodOptional<z.ZodString>;
                at: z.ZodArray<z.ZodString>;
                template: z.ZodOptional<z.ZodString>;
                transform: z.ZodOptional<z.ZodEnum<{
                    "strip-quotes": "strip-quotes";
                    "url-decode": "url-decode";
                }>>;
                escape: z.ZodOptional<z.ZodEnum<{
                    json: "json";
                    url: "url";
                }>>;
            }, z.core.$strip>>>;
        }, z.core.$strip>>;
        path: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    volatile: z.ZodDefault<z.ZodArray<z.ZodObject<{
        at: z.ZodArray<z.ZodString>;
        shape: z.ZodObject<{
            charset: z.ZodEnum<{
                base64: "base64";
                base64url: "base64url";
                digits: "digits";
                hex: "hex";
            }>;
            length: z.ZodNumber;
        }, z.core.$strip>;
        anchor: z.ZodString;
    }, z.core.$strip>>>;
    trigger: z.ZodObject<{
        url: z.ZodString;
        steps: z.ZodOptional<z.ZodArray<z.ZodObject<{
            action: z.ZodEnum<{
                click: "click";
                fill: "fill";
                goto: "goto";
                press: "press";
                wait: "wait";
            }>;
            selector: z.ZodOptional<z.ZodString>;
            value: z.ZodOptional<z.ZodString>;
            ms: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>>>;
        softFrom: z.ZodOptional<z.ZodString>;
        confirms: z.ZodOptional<z.ZodArray<z.ZodObject<{
            step: z.ZodNumber;
            digest: z.ZodString;
        }, z.core.$strip>>>;
        companions: z.ZodOptional<z.ZodArray<z.ZodObject<{
            method: z.ZodOptional<z.ZodString>;
            host: z.ZodOptional<z.ZodString>;
            path: z.ZodOptional<z.ZodString>;
            operationName: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
    }, z.core.$strip>;
    match: z.ZodDefault<z.ZodObject<{
        method: z.ZodOptional<z.ZodString>;
        host: z.ZodOptional<z.ZodString>;
        path: z.ZodOptional<z.ZodString>;
        operationName: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    response: z.ZodDefault<z.ZodObject<{
        format: z.ZodDefault<z.ZodEnum<{
            embedded: "embedded";
            html: "html";
            json: "json";
        }>>;
        contentType: z.ZodOptional<z.ZodString>;
        xssiPrefix: z.ZodOptional<z.ZodString>;
        extract: z.ZodOptional<z.ZodString>;
        pick: z.ZodOptional<z.ZodArray<z.ZodString>>;
        shape: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
        html: z.ZodOptional<z.ZodObject<{
            items: z.ZodString;
            fields: z.ZodRecord<z.ZodString, z.ZodString>;
            empty: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        embedded: z.ZodOptional<z.ZodObject<{
            regex: z.ZodString;
        }, z.core.$strip>>;
        key: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    params: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodDefault<z.ZodEnum<{
            array: "array";
            boolean: "boolean";
            number: "number";
            object: "object";
            string: "string";
        }>>;
        required: z.ZodDefault<z.ZodBoolean>;
        description: z.ZodOptional<z.ZodString>;
        example: z.ZodOptional<z.ZodUnknown>;
        default: z.ZodOptional<z.ZodUnknown>;
        pattern: z.ZodOptional<z.ZodString>;
        hint: z.ZodOptional<z.ZodString>;
        enum: z.ZodOptional<z.ZodArray<z.ZodString>>;
        min: z.ZodOptional<z.ZodNumber>;
        max: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>>;
    readOnly: z.ZodBoolean;
    public: z.ZodOptional<z.ZodArray<z.ZodString>>;
    minTier: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>]>>;
    learnedLoggedIn: z.ZodDefault<z.ZodBoolean>;
    learnedAt: z.ZodOptional<z.ZodString>;
    checks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        args: z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean]>>;
        expect: z.ZodEnum<{
            empty: "empty";
            input: "input";
            result: "result";
        }>;
        purpose: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    paging: z.ZodOptional<z.ZodObject<{
        param: z.ZodString;
        next: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>;
    readback: z.ZodOptional<z.ZodUnion<readonly [z.ZodObject<{
        op: z.ZodString;
        args: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
        find: z.ZodOptional<z.ZodObject<{
            field: z.ZodString;
            equals: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strict>, z.ZodObject<{
        read: z.ZodObject<{
            name: z.ZodString;
            request: z.ZodObject<{
                method: z.ZodString;
                url: z.ZodString;
                headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                    [k: string]: string;
                }, Record<string, string>>>;
                body: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>;
            slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
                param: z.ZodOptional<z.ZodString>;
                ref: z.ZodOptional<z.ZodString>;
                at: z.ZodArray<z.ZodString>;
                template: z.ZodOptional<z.ZodString>;
                transform: z.ZodOptional<z.ZodEnum<{
                    "strip-quotes": "strip-quotes";
                    "url-decode": "url-decode";
                }>>;
                escape: z.ZodOptional<z.ZodEnum<{
                    json: "json";
                    url: "url";
                }>>;
                gen: z.ZodOptional<z.ZodLiteral<"uuid">>;
                from: z.ZodOptional<z.ZodObject<{
                    request: z.ZodObject<{
                        method: z.ZodString;
                        url: z.ZodString;
                        headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                            [k: string]: string;
                        }, Record<string, string>>>;
                        body: z.ZodOptional<z.ZodString>;
                    }, z.core.$strip>;
                    slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
                        param: z.ZodOptional<z.ZodString>;
                        ref: z.ZodOptional<z.ZodString>;
                        at: z.ZodArray<z.ZodString>;
                        template: z.ZodOptional<z.ZodString>;
                        transform: z.ZodOptional<z.ZodEnum<{
                            "strip-quotes": "strip-quotes";
                            "url-decode": "url-decode";
                        }>>;
                        escape: z.ZodOptional<z.ZodEnum<{
                            json: "json";
                            url: "url";
                        }>>;
                    }, z.core.$strip>>>;
                }, z.core.$strip>>;
                path: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>>;
            volatile: z.ZodDefault<z.ZodArray<z.ZodObject<{
                at: z.ZodArray<z.ZodString>;
                shape: z.ZodObject<{
                    charset: z.ZodEnum<{
                        base64: "base64";
                        base64url: "base64url";
                        digits: "digits";
                        hex: "hex";
                    }>;
                    length: z.ZodNumber;
                }, z.core.$strip>;
                anchor: z.ZodString;
            }, z.core.$strip>>>;
            trigger: z.ZodObject<{
                url: z.ZodString;
                steps: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    action: z.ZodEnum<{
                        click: "click";
                        fill: "fill";
                        goto: "goto";
                        press: "press";
                        wait: "wait";
                    }>;
                    selector: z.ZodOptional<z.ZodString>;
                    value: z.ZodOptional<z.ZodString>;
                    ms: z.ZodOptional<z.ZodNumber>;
                }, z.core.$strip>>>;
                softFrom: z.ZodOptional<z.ZodString>;
                confirms: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    step: z.ZodNumber;
                    digest: z.ZodString;
                }, z.core.$strip>>>;
                companions: z.ZodOptional<z.ZodArray<z.ZodObject<{
                    method: z.ZodOptional<z.ZodString>;
                    host: z.ZodOptional<z.ZodString>;
                    path: z.ZodOptional<z.ZodString>;
                    operationName: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>>>;
            }, z.core.$strip>;
            match: z.ZodDefault<z.ZodObject<{
                method: z.ZodOptional<z.ZodString>;
                host: z.ZodOptional<z.ZodString>;
                path: z.ZodOptional<z.ZodString>;
                operationName: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>;
            response: z.ZodDefault<z.ZodObject<{
                format: z.ZodDefault<z.ZodEnum<{
                    embedded: "embedded";
                    html: "html";
                    json: "json";
                }>>;
                contentType: z.ZodOptional<z.ZodString>;
                xssiPrefix: z.ZodOptional<z.ZodString>;
                extract: z.ZodOptional<z.ZodString>;
                pick: z.ZodOptional<z.ZodArray<z.ZodString>>;
                shape: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
                html: z.ZodOptional<z.ZodObject<{
                    items: z.ZodString;
                    fields: z.ZodRecord<z.ZodString, z.ZodString>;
                    empty: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>>;
                embedded: z.ZodOptional<z.ZodObject<{
                    regex: z.ZodString;
                }, z.core.$strip>>;
                key: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>;
            params: z.ZodDefault<z.ZodArray<z.ZodObject<{
                name: z.ZodString;
                type: z.ZodDefault<z.ZodEnum<{
                    array: "array";
                    boolean: "boolean";
                    number: "number";
                    object: "object";
                    string: "string";
                }>>;
                required: z.ZodDefault<z.ZodBoolean>;
                description: z.ZodOptional<z.ZodString>;
                example: z.ZodOptional<z.ZodUnknown>;
                default: z.ZodOptional<z.ZodUnknown>;
                pattern: z.ZodOptional<z.ZodString>;
                hint: z.ZodOptional<z.ZodString>;
                enum: z.ZodOptional<z.ZodArray<z.ZodString>>;
                min: z.ZodOptional<z.ZodNumber>;
                max: z.ZodOptional<z.ZodNumber>;
            }, z.core.$strip>>>;
            public: z.ZodOptional<z.ZodArray<z.ZodString>>;
            minTier: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>]>>;
            learnedLoggedIn: z.ZodDefault<z.ZodBoolean>;
            paging: z.ZodOptional<z.ZodObject<{
                param: z.ZodString;
                next: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>;
        }, z.core.$strip>;
        args: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
        find: z.ZodOptional<z.ZodObject<{
            field: z.ZodString;
            equals: z.ZodString;
        }, z.core.$strip>>;
    }, z.core.$strict>]>>;
    links: z.ZodOptional<z.ZodArray<z.ZodObject<{
        from: z.ZodString;
        to: z.ZodObject<{
            op: z.ZodString;
            arg: z.ZodString;
        }, z.core.$strip>;
        transform: z.ZodOptional<z.ZodString>;
    }, z.core.$strip>>>;
    unproven: z.ZodOptional<z.ZodObject<{
        params: z.ZodArray<z.ZodString>;
        reason: z.ZodString;
    }, z.core.$strip>>;
    version: z.ZodOptional<z.ZodObject<{
        hash: z.ZodString;
        status: z.ZodString;
        review: z.ZodOptional<z.ZodArray<z.ZodString>>;
    }, z.core.$strip>>;
    publicOnly: z.ZodOptional<z.ZodLiteral<true>>;
}, z.core.$strip>;
/** The most a budget can say: an hour between requests, and one a second over the hour (store.ts keeps that many sends). */
export declare const MAX_PACE_INTERVAL_MS: number;
export declare const MAX_PER_HOUR = 3600;
export declare const SiteSchema: z.ZodObject<{
    name: z.ZodString;
    displayName: z.ZodOptional<z.ZodString>;
    baseUrl: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    loginCookies: z.ZodOptional<z.ZodArray<z.ZodString>>;
    aliases: z.ZodOptional<z.ZodArray<z.ZodString>>;
    pace: z.ZodOptional<z.ZodObject<{
        minIntervalMs: z.ZodOptional<z.ZodNumber>;
        perHour: z.ZodOptional<z.ZodNumber>;
    }, z.core.$strip>>;
    operations: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        request: z.ZodObject<{
            method: z.ZodString;
            url: z.ZodString;
            headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                [k: string]: string;
            }, Record<string, string>>>;
            body: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>;
        slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
            param: z.ZodOptional<z.ZodString>;
            ref: z.ZodOptional<z.ZodString>;
            at: z.ZodArray<z.ZodString>;
            template: z.ZodOptional<z.ZodString>;
            transform: z.ZodOptional<z.ZodEnum<{
                "strip-quotes": "strip-quotes";
                "url-decode": "url-decode";
            }>>;
            escape: z.ZodOptional<z.ZodEnum<{
                json: "json";
                url: "url";
            }>>;
            gen: z.ZodOptional<z.ZodLiteral<"uuid">>;
            from: z.ZodOptional<z.ZodObject<{
                request: z.ZodObject<{
                    method: z.ZodString;
                    url: z.ZodString;
                    headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                        [k: string]: string;
                    }, Record<string, string>>>;
                    body: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>;
                slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    param: z.ZodOptional<z.ZodString>;
                    ref: z.ZodOptional<z.ZodString>;
                    at: z.ZodArray<z.ZodString>;
                    template: z.ZodOptional<z.ZodString>;
                    transform: z.ZodOptional<z.ZodEnum<{
                        "strip-quotes": "strip-quotes";
                        "url-decode": "url-decode";
                    }>>;
                    escape: z.ZodOptional<z.ZodEnum<{
                        json: "json";
                        url: "url";
                    }>>;
                }, z.core.$strip>>>;
            }, z.core.$strip>>;
            path: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        volatile: z.ZodDefault<z.ZodArray<z.ZodObject<{
            at: z.ZodArray<z.ZodString>;
            shape: z.ZodObject<{
                charset: z.ZodEnum<{
                    base64: "base64";
                    base64url: "base64url";
                    digits: "digits";
                    hex: "hex";
                }>;
                length: z.ZodNumber;
            }, z.core.$strip>;
            anchor: z.ZodString;
        }, z.core.$strip>>>;
        trigger: z.ZodObject<{
            url: z.ZodString;
            steps: z.ZodOptional<z.ZodArray<z.ZodObject<{
                action: z.ZodEnum<{
                    click: "click";
                    fill: "fill";
                    goto: "goto";
                    press: "press";
                    wait: "wait";
                }>;
                selector: z.ZodOptional<z.ZodString>;
                value: z.ZodOptional<z.ZodString>;
                ms: z.ZodOptional<z.ZodNumber>;
            }, z.core.$strip>>>;
            softFrom: z.ZodOptional<z.ZodString>;
            confirms: z.ZodOptional<z.ZodArray<z.ZodObject<{
                step: z.ZodNumber;
                digest: z.ZodString;
            }, z.core.$strip>>>;
            companions: z.ZodOptional<z.ZodArray<z.ZodObject<{
                method: z.ZodOptional<z.ZodString>;
                host: z.ZodOptional<z.ZodString>;
                path: z.ZodOptional<z.ZodString>;
                operationName: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>>;
        }, z.core.$strip>;
        match: z.ZodDefault<z.ZodObject<{
            method: z.ZodOptional<z.ZodString>;
            host: z.ZodOptional<z.ZodString>;
            path: z.ZodOptional<z.ZodString>;
            operationName: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        response: z.ZodDefault<z.ZodObject<{
            format: z.ZodDefault<z.ZodEnum<{
                embedded: "embedded";
                html: "html";
                json: "json";
            }>>;
            contentType: z.ZodOptional<z.ZodString>;
            xssiPrefix: z.ZodOptional<z.ZodString>;
            extract: z.ZodOptional<z.ZodString>;
            pick: z.ZodOptional<z.ZodArray<z.ZodString>>;
            shape: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
            html: z.ZodOptional<z.ZodObject<{
                items: z.ZodString;
                fields: z.ZodRecord<z.ZodString, z.ZodString>;
                empty: z.ZodOptional<z.ZodString>;
            }, z.core.$strip>>;
            embedded: z.ZodOptional<z.ZodObject<{
                regex: z.ZodString;
            }, z.core.$strip>>;
            key: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        params: z.ZodDefault<z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodDefault<z.ZodEnum<{
                array: "array";
                boolean: "boolean";
                number: "number";
                object: "object";
                string: "string";
            }>>;
            required: z.ZodDefault<z.ZodBoolean>;
            description: z.ZodOptional<z.ZodString>;
            example: z.ZodOptional<z.ZodUnknown>;
            default: z.ZodOptional<z.ZodUnknown>;
            pattern: z.ZodOptional<z.ZodString>;
            hint: z.ZodOptional<z.ZodString>;
            enum: z.ZodOptional<z.ZodArray<z.ZodString>>;
            min: z.ZodOptional<z.ZodNumber>;
            max: z.ZodOptional<z.ZodNumber>;
        }, z.core.$strip>>>;
        readOnly: z.ZodBoolean;
        public: z.ZodOptional<z.ZodArray<z.ZodString>>;
        minTier: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>]>>;
        learnedLoggedIn: z.ZodDefault<z.ZodBoolean>;
        learnedAt: z.ZodOptional<z.ZodString>;
        checks: z.ZodOptional<z.ZodArray<z.ZodObject<{
            args: z.ZodRecord<z.ZodString, z.ZodUnion<readonly [z.ZodString, z.ZodNumber, z.ZodBoolean]>>;
            expect: z.ZodEnum<{
                empty: "empty";
                input: "input";
                result: "result";
            }>;
            purpose: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        paging: z.ZodOptional<z.ZodObject<{
            param: z.ZodString;
            next: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>;
        readback: z.ZodOptional<z.ZodUnion<readonly [z.ZodObject<{
            op: z.ZodString;
            args: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
            find: z.ZodOptional<z.ZodObject<{
                field: z.ZodString;
                equals: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strict>, z.ZodObject<{
            read: z.ZodObject<{
                name: z.ZodString;
                request: z.ZodObject<{
                    method: z.ZodString;
                    url: z.ZodString;
                    headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                        [k: string]: string;
                    }, Record<string, string>>>;
                    body: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>;
                slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    param: z.ZodOptional<z.ZodString>;
                    ref: z.ZodOptional<z.ZodString>;
                    at: z.ZodArray<z.ZodString>;
                    template: z.ZodOptional<z.ZodString>;
                    transform: z.ZodOptional<z.ZodEnum<{
                        "strip-quotes": "strip-quotes";
                        "url-decode": "url-decode";
                    }>>;
                    escape: z.ZodOptional<z.ZodEnum<{
                        json: "json";
                        url: "url";
                    }>>;
                    gen: z.ZodOptional<z.ZodLiteral<"uuid">>;
                    from: z.ZodOptional<z.ZodObject<{
                        request: z.ZodObject<{
                            method: z.ZodString;
                            url: z.ZodString;
                            headers: z.ZodPipe<z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>, z.ZodTransform<{
                                [k: string]: string;
                            }, Record<string, string>>>;
                            body: z.ZodOptional<z.ZodString>;
                        }, z.core.$strip>;
                        slots: z.ZodDefault<z.ZodArray<z.ZodObject<{
                            param: z.ZodOptional<z.ZodString>;
                            ref: z.ZodOptional<z.ZodString>;
                            at: z.ZodArray<z.ZodString>;
                            template: z.ZodOptional<z.ZodString>;
                            transform: z.ZodOptional<z.ZodEnum<{
                                "strip-quotes": "strip-quotes";
                                "url-decode": "url-decode";
                            }>>;
                            escape: z.ZodOptional<z.ZodEnum<{
                                json: "json";
                                url: "url";
                            }>>;
                        }, z.core.$strip>>>;
                    }, z.core.$strip>>;
                    path: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>>>;
                volatile: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    at: z.ZodArray<z.ZodString>;
                    shape: z.ZodObject<{
                        charset: z.ZodEnum<{
                            base64: "base64";
                            base64url: "base64url";
                            digits: "digits";
                            hex: "hex";
                        }>;
                        length: z.ZodNumber;
                    }, z.core.$strip>;
                    anchor: z.ZodString;
                }, z.core.$strip>>>;
                trigger: z.ZodObject<{
                    url: z.ZodString;
                    steps: z.ZodOptional<z.ZodArray<z.ZodObject<{
                        action: z.ZodEnum<{
                            click: "click";
                            fill: "fill";
                            goto: "goto";
                            press: "press";
                            wait: "wait";
                        }>;
                        selector: z.ZodOptional<z.ZodString>;
                        value: z.ZodOptional<z.ZodString>;
                        ms: z.ZodOptional<z.ZodNumber>;
                    }, z.core.$strip>>>;
                    softFrom: z.ZodOptional<z.ZodString>;
                    confirms: z.ZodOptional<z.ZodArray<z.ZodObject<{
                        step: z.ZodNumber;
                        digest: z.ZodString;
                    }, z.core.$strip>>>;
                    companions: z.ZodOptional<z.ZodArray<z.ZodObject<{
                        method: z.ZodOptional<z.ZodString>;
                        host: z.ZodOptional<z.ZodString>;
                        path: z.ZodOptional<z.ZodString>;
                        operationName: z.ZodOptional<z.ZodString>;
                    }, z.core.$strip>>>;
                }, z.core.$strip>;
                match: z.ZodDefault<z.ZodObject<{
                    method: z.ZodOptional<z.ZodString>;
                    host: z.ZodOptional<z.ZodString>;
                    path: z.ZodOptional<z.ZodString>;
                    operationName: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>>;
                response: z.ZodDefault<z.ZodObject<{
                    format: z.ZodDefault<z.ZodEnum<{
                        embedded: "embedded";
                        html: "html";
                        json: "json";
                    }>>;
                    contentType: z.ZodOptional<z.ZodString>;
                    xssiPrefix: z.ZodOptional<z.ZodString>;
                    extract: z.ZodOptional<z.ZodString>;
                    pick: z.ZodOptional<z.ZodArray<z.ZodString>>;
                    shape: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
                    html: z.ZodOptional<z.ZodObject<{
                        items: z.ZodString;
                        fields: z.ZodRecord<z.ZodString, z.ZodString>;
                        empty: z.ZodOptional<z.ZodString>;
                    }, z.core.$strip>>;
                    embedded: z.ZodOptional<z.ZodObject<{
                        regex: z.ZodString;
                    }, z.core.$strip>>;
                    key: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>>;
                params: z.ZodDefault<z.ZodArray<z.ZodObject<{
                    name: z.ZodString;
                    type: z.ZodDefault<z.ZodEnum<{
                        array: "array";
                        boolean: "boolean";
                        number: "number";
                        object: "object";
                        string: "string";
                    }>>;
                    required: z.ZodDefault<z.ZodBoolean>;
                    description: z.ZodOptional<z.ZodString>;
                    example: z.ZodOptional<z.ZodUnknown>;
                    default: z.ZodOptional<z.ZodUnknown>;
                    pattern: z.ZodOptional<z.ZodString>;
                    hint: z.ZodOptional<z.ZodString>;
                    enum: z.ZodOptional<z.ZodArray<z.ZodString>>;
                    min: z.ZodOptional<z.ZodNumber>;
                    max: z.ZodOptional<z.ZodNumber>;
                }, z.core.$strip>>>;
                public: z.ZodOptional<z.ZodArray<z.ZodString>>;
                minTier: z.ZodDefault<z.ZodUnion<readonly [z.ZodLiteral<1>, z.ZodLiteral<2>, z.ZodLiteral<3>]>>;
                learnedLoggedIn: z.ZodDefault<z.ZodBoolean>;
                paging: z.ZodOptional<z.ZodObject<{
                    param: z.ZodString;
                    next: z.ZodOptional<z.ZodString>;
                }, z.core.$strip>>;
            }, z.core.$strip>;
            args: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodString>>;
            find: z.ZodOptional<z.ZodObject<{
                field: z.ZodString;
                equals: z.ZodString;
            }, z.core.$strip>>;
        }, z.core.$strict>]>>;
        links: z.ZodOptional<z.ZodArray<z.ZodObject<{
            from: z.ZodString;
            to: z.ZodObject<{
                op: z.ZodString;
                arg: z.ZodString;
            }, z.core.$strip>;
            transform: z.ZodOptional<z.ZodString>;
        }, z.core.$strip>>>;
        unproven: z.ZodOptional<z.ZodObject<{
            params: z.ZodArray<z.ZodString>;
            reason: z.ZodString;
        }, z.core.$strip>>;
        version: z.ZodOptional<z.ZodObject<{
            hash: z.ZodString;
            status: z.ZodString;
            review: z.ZodOptional<z.ZodArray<z.ZodString>>;
        }, z.core.$strip>>;
        publicOnly: z.ZodOptional<z.ZodLiteral<true>>;
    }, z.core.$strip>>>;
    shared: z.ZodOptional<z.ZodObject<{
        from: z.ZodString;
        sha256: z.ZodString;
        by: z.ZodOptional<z.ZodEnum<{
            agent: "agent";
            upgrade: "upgrade";
        }>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
export type Request = z.infer<typeof RequestSchema>;
export type Slot = z.infer<typeof SlotSchema>;
export type Lookup = z.infer<typeof LookupSchema>;
export type Volatile = z.infer<typeof VolatileSchema>;
export type Trigger = z.infer<typeof TriggerSchema>;
export type Confirm = z.infer<typeof ConfirmSchema>;
export type Match = z.infer<typeof MatchSchema>;
export type ResponseSpec = z.infer<typeof ResponseSchema>;
export type Param = z.infer<typeof ParamSchema>;
export type Check = z.infer<typeof CheckSchema>;
export type Paging = z.infer<typeof PagingSchema>;
export type Readback = z.infer<typeof ReadbackSchema>;
export type ReadbackRef = Extract<Readback, {
    op: string;
}>;
export type ReadbackRead = Extract<Readback, {
    read: unknown;
}>["read"];
export type Operation = z.infer<typeof OperationSchema>;
export type OperationLink = z.infer<typeof OperationLinkSchema>;
export type Site = z.infer<typeof SiteSchema>;
/** The name a readback's read goes by: the op it names, or the label of the one it carries. */
export declare const readbackName: (rb: Readback) => string;
export declare function parseSite(input: unknown): Site;
