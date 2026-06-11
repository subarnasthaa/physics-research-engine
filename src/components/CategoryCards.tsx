'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { categories } from '@/lib/categories';

interface CategoryCardsProps {
  onCategorySelect: (categoryId: string) => void;
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

export function CategoryCards({ onCategorySelect }: CategoryCardsProps) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
    >
      {categories.map((cat) => (
        <motion.div key={cat.id} variants={item}>
          <Card
            onClick={() => onCategorySelect(cat.id)}
            className="group cursor-pointer overflow-hidden border-border/60 transition-shadow hover:shadow-md"
          >
            <CardContent className={`relative p-4 bg-gradient-to-br ${cat.color}`}>
              <div className="flex items-start gap-3">
                <span className="text-2xl leading-none" role="img" aria-hidden="true">
                  {cat.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold leading-tight text-foreground group-hover:text-primary transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                    {cat.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}