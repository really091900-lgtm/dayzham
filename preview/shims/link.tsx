import { toHash } from "../router";
export default function Link({ href, children, ...rest }: any) {
  return <a href={toHash(href)} {...rest}>{children}</a>;
}
