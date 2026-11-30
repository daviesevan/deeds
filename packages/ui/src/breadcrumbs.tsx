import { CaretRight } from "@phosphor-icons/react/ssr";
import type { BreadcrumbItem, LinkRenderer } from "./shell-types";

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  renderLink?: LinkRenderer;
};

const defaultLink: LinkRenderer = ({ href, className, children, onClick, ...rest }) => (
  <a href={href} className={className} onClick={onClick} {...rest}>
    {children}
  </a>
);

export function Breadcrumbs({ items, renderLink = defaultLink }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol className="breadcrumbs-list">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="breadcrumbs-item">
              {idx > 0 && <CaretRight size={12} weight="bold" className="breadcrumbs-sep" aria-hidden="true" />}
              {isLast ? (
                <span className="breadcrumbs-current" aria-current="page">
                  {item.label}
                </span>
              ) : item.onClick ? (
                <button
                  type="button"
                  className="breadcrumbs-link"
                  style={{ border: "none", background: "none", padding: 0, font: "inherit", cursor: "pointer" }}
                  onClick={item.onClick}
                >
                  {item.label}
                </button>
              ) : item.href ? (
                renderLink({ href: item.href, className: "breadcrumbs-link", children: item.label })
              ) : (
                <span className="breadcrumbs-link">{item.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
