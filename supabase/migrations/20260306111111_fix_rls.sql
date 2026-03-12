CREATE POLICY "Users can insert their own panels" ON panels FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own panels" ON panels FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own tabs" ON tabs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own tabs" ON tabs FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own cities" ON cities FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own cities" ON cities FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own news_sources" ON news_sources FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own news_sources" ON news_sources FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
