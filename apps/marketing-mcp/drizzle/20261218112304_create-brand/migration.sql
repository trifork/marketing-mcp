CREATE TABLE [brand] (
	[id] int,
	[data] nvarchar(max) NOT NULL,
	[updated_at] datetime2 NOT NULL,
	[updated_by] nvarchar(256) NOT NULL,
	CONSTRAINT [brand_pkey] PRIMARY KEY([id])
);
