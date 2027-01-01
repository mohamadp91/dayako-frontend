# Editing texts

Change a text by editing the JSON value in `messages/fa/<namespace>.json`. No code changes are needed.
After editing, run `npm run i18n:check`.

| Namespace    | Used by                                                         | Placeholders                                                |
| ------------ | --------------------------------------------------------------- | ----------------------------------------------------------- |
| `common`     | everywhere (site name, search, cart, retry)                     | none                                                        |
| `nav`        | masthead, mobile menu                                           | none                                                        |
| `footer`     | footer                                                          | `{value}` in `phone` and `address`, `{year}` in `copyright` |
| `home`       | landing hero                                                    | none                                                        |
| `errors`     | error pages, mapped errors (`errors.page.*`, `errors.upload.*`) | none                                                        |
| `validation` | form messages (schemas carry keys such as `maxLength\|max=200`) | `{min}`, `{max}`                                            |
| `seo`        | titles and descriptions                                         | `{page}`, `{site}`                                          |
| `specimen`   | dev-only font specimen                                          | `{price}`, `{date}`                                         |

Rules: keys are semantic (never the text itself); use `{name}` for variables; avoid the apostrophe character inside values (ICU quoting). Backend messages (API errors) are not in these files.
