CREATE TABLE "wishlist_follows" (
	"user_id" text NOT NULL,
	"wishlist_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wishlist_follows_user_id_wishlist_id_pk" PRIMARY KEY("user_id","wishlist_id")
);
--> statement-breakpoint
ALTER TABLE "wishlist_follows" ADD CONSTRAINT "wishlist_follows_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlist_follows" ADD CONSTRAINT "wishlist_follows_wishlist_id_wishlists_id_fk" FOREIGN KEY ("wishlist_id") REFERENCES "public"."wishlists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "wishlist_follows_user_created_idx" ON "wishlist_follows" USING btree ("user_id","created_at" DESC);
