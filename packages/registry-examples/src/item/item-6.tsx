import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '@gentleduck/registry-ui/item'

const articles = [
  {
    author: 'Dana Whitfield',
    category: 'Engineering',
    readTime: '6 min',
    title: 'Building Accessible Components from Scratch',
    slug: 'accessible-components',
  },
  {
    author: 'Marcus Lee',
    category: 'Design',
    readTime: '4 min',
    title: 'Color Systems That Scale Across Themes',
    slug: 'color-systems',
  },
  {
    author: 'Priya Sharma',
    category: 'DevOps',
    readTime: '8 min',
    title: 'Zero-Downtime Deployments with Blue-Green Strategy',
    slug: 'zero-downtime-deployments',
  },
]

export default function Item6() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <ItemGroup className="gap-4">
        {articles.map((article) => (
          <Item asChild key={article.title} variant="outline">
            <a href={`#${article.slug}`}>
              <ItemMedia variant="image">
                <img
                  alt=""
                  className="object-cover grayscale"
                  height={32}
                  src={`https://avatar.vercel.sh/${article.title}`}
                  width={32}
                />
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="line-clamp-1">
                  {article.title} - <span className="text-muted-foreground">{article.category}</span>
                </ItemTitle>
                <ItemDescription>{article.author}</ItemDescription>
              </ItemContent>
              <ItemContent className="flex-none text-center">
                <ItemDescription>{article.readTime}</ItemDescription>
              </ItemContent>
            </a>
          </Item>
        ))}
      </ItemGroup>
    </div>
  )
}
