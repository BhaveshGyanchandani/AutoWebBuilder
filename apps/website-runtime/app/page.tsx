export default function Home() {
  return (
    <main>
      <h1>Website runtime</h1>
      <p>
        Renders template previews for the dashboard at <code>/preview/&lt;websiteId&gt;?token=…</code>. Published
        sites are static output of the same renderer, hosted by the deployment provider.
      </p>
    </main>
  );
}
