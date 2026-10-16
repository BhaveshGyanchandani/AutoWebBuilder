-- CreateIndex
CREATE UNIQUE INDEX "page_schemas_templateId_pageType_version_key" ON "page_schemas"("templateId", "pageType", "version");

